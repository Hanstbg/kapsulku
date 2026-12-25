-- KapsulKu, tahap 3-4: jurnal (foto + mood), rekaman suara di kapsul, Storage.
-- Jalankan setelah 001. Aman kalau tidak sengaja dijalankan dua kali.

begin;

-- 1. JURNAL ----------------------------------------------------------

create table if not exists public.journal_entries (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid()
             references auth.users (id) on delete cascade,
  entry_date date not null check (entry_date between '2000-01-01' and '2100-12-31'),
  mood       smallint not null check (mood between 1 and 5),
  note       text not null default '' check (char_length(note) <= 1000),
  photo_path text unique,
  created_at timestamptz not null default now(),
  -- foto hanya boleh menunjuk ke folder pemiliknya
  check (photo_path is null or photo_path like user_id::text || '/%')
);

create index if not exists journal_user_date_idx
  on public.journal_entries (user_id, entry_date desc);

alter table public.journal_entries enable row level security;

drop policy if exists "jurnal: lihat milik sendiri" on public.journal_entries;
create policy "jurnal: lihat milik sendiri" on public.journal_entries
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "jurnal: buat milik sendiri" on public.journal_entries;
create policy "jurnal: buat milik sendiri" on public.journal_entries
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "jurnal: hapus milik sendiri" on public.journal_entries;
create policy "jurnal: hapus milik sendiri" on public.journal_entries
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.journal_entries from anon, authenticated;
grant select, insert, delete on public.journal_entries to authenticated;
grant select, insert, update, delete on public.journal_entries to service_role;

-- 2. REKAMAN SUARA DI KAPSUL -----------------------------------------

alter table public.capsules add column if not exists audio_path text unique;

alter table public.capsules drop constraint if exists capsules_audio_path_milik;
alter table public.capsules add constraint capsules_audio_path_milik
  check (audio_path is null or audio_path like user_id::text || '/%');

-- created_at dan id tidak boleh diisi sendiri: aturan buka rekaman bergantung padanya.
revoke insert on public.capsules from authenticated;
grant insert (user_id, title, open_at, audio_path) on public.capsules to authenticated;

drop function if exists public.create_capsule(text, text, timestamptz);

create or replace function public.create_capsule(
  p_title      text,
  p_message    text,
  p_open_at    timestamptz,
  p_audio_path text default null
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if btrim(coalesce(p_message, '')) = '' and p_audio_path is null then
    raise exception 'Kapsul harus berisi pesan atau rekaman' using errcode = '23514';
  end if;

  insert into public.capsules (title, open_at, audio_path)
  values (p_title, p_open_at, p_audio_path)
  returning id into v_id;

  if btrim(coalesce(p_message, '')) <> '' then
    insert into public.capsule_contents (capsule_id, message)
    values (v_id, p_message);
  end if;

  return v_id;
end;
$$;

revoke execute on function public.create_capsule(text, text, timestamptz, text)
  from public, anon;
grant execute on function public.create_capsule(text, text, timestamptz, text)
  to authenticated;

-- 3. STORAGE ---------------------------------------------------------
-- Dua bucket privat. Setiap file disimpan di folder bernama id pemiliknya.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('foto',  'foto',  false, 3145728, array['image/jpeg']),
  ('suara', 'suara', false, 3145728, array['audio/mp4', 'audio/webm', 'audio/ogg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "kapsulku: unggah ke folder sendiri" on storage.objects;
create policy "kapsulku: unggah ke folder sendiri" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('foto', 'suara')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "kapsulku: lihat foto sendiri" on storage.objects;
create policy "kapsulku: lihat foto sendiri" on storage.objects
  for select to authenticated
  using (bucket_id = 'foto' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "kapsulku: hapus foto sendiri" on storage.objects;
create policy "kapsulku: hapus foto sendiri" on storage.objects
  for delete to authenticated
  using (bucket_id = 'foto' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Rekaman baru bisa diputar setelah open_at. Batas 10 menit mencegah rekaman
-- lama ditempelkan ke kapsul baru yang waktu bukanya lebih cepat.
drop policy if exists "kapsulku: putar suara setelah terbuka" on storage.objects;
create policy "kapsulku: putar suara setelah terbuka" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'suara'
    and exists (
      select 1 from public.capsules c
      where c.audio_path = objects.name
        and c.user_id = (select auth.uid())
        and c.open_at <= now()
        and c.created_at < objects.created_at + interval '10 minutes'
    )
  );

commit;
