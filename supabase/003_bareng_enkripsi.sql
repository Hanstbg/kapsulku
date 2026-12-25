-- KapsulKu, tahap 4: kapsul bareng teman dan ruang untuk isi terenkripsi.
-- Jalankan setelah 002. Aman kalau tidak sengaja dijalankan dua kali.

begin;

-- 1. ENKRIPSI --------------------------------------------------------
-- Teks terenkripsi lebih panjang dari aslinya. Batas 10.000 karakter dijaga aplikasi.

alter table public.capsule_contents drop constraint if exists capsule_contents_message_check;
alter table public.capsule_contents add constraint capsule_contents_message_check
  check (char_length(btrim(message)) between 1 and 60000);

update storage.buckets
  set allowed_mime_types = array['audio/mp4', 'audio/webm', 'audio/ogg', 'application/octet-stream']
  where id = 'suara';

-- 2. TABEL KAPSUL BARENG ---------------------------------------------

create table if not exists public.group_capsules (
  id           uuid primary key default gen_random_uuid(),
  -- Kalau pembuatnya menghapus akun, kapsulnya tetap ada untuk anggota lain.
  owner_id     uuid references auth.users (id) on delete set null,
  title        text not null check (char_length(btrim(title)) between 1 and 100),
  open_at      timestamptz not null,
  invite_token text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_at   timestamptz not null default now()
);

create table if not exists public.group_members (
  capsule_id uuid not null references public.group_capsules (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  name       text not null check (char_length(btrim(name)) between 1 and 60),
  joined_at  timestamptz not null default now(),
  primary key (capsule_id, user_id)
);
create index if not exists group_members_user_idx on public.group_members (user_id);

create table if not exists public.group_messages (
  capsule_id uuid not null,
  user_id    uuid not null default auth.uid(),
  message    text not null default '' check (char_length(message) <= 60000),
  audio_path text unique,
  created_at timestamptz not null default now(),
  primary key (capsule_id, user_id),
  foreign key (capsule_id, user_id)
    references public.group_members (capsule_id, user_id) on delete cascade,
  check (message <> '' or audio_path is not null),
  check (audio_path is null or audio_path like user_id::text || '/%')
);

alter table public.group_capsules enable row level security;
alter table public.group_members  enable row level security;
alter table public.group_messages enable row level security;

-- 3. FUNGSI BANTU ----------------------------------------------------
-- Skema private tidak bisa dipanggil lewat API.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.is_group_member(p_capsule uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.group_members m
    where m.capsule_id = p_capsule and m.user_id = auth.uid()
  );
$$;
revoke execute on function private.is_group_member(uuid) from public, anon;
grant execute on function private.is_group_member(uuid) to authenticated;

-- Kapsul tanpa anggota ikut terhapus.
create or replace function private.drop_empty_group()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from public.group_capsules g
  where g.id = old.capsule_id
    and not exists (select 1 from public.group_members m where m.capsule_id = old.capsule_id);
  return null;
end;
$$;
revoke execute on function private.drop_empty_group() from public, anon, authenticated;

drop trigger if exists group_members_drop_empty on public.group_members;
create trigger group_members_drop_empty after delete on public.group_members
  for each row execute function private.drop_empty_group();

-- 4. RLS -------------------------------------------------------------

drop policy if exists "bareng: anggota lihat kapsul" on public.group_capsules;
create policy "bareng: anggota lihat kapsul" on public.group_capsules
  for select to authenticated using (private.is_group_member(id));

drop policy if exists "bareng: pembuat hapus kapsul" on public.group_capsules;
create policy "bareng: pembuat hapus kapsul" on public.group_capsules
  for delete to authenticated using (owner_id = (select auth.uid()));

drop policy if exists "bareng: lihat sesama anggota" on public.group_members;
create policy "bareng: lihat sesama anggota" on public.group_members
  for select to authenticated using (private.is_group_member(capsule_id));

drop policy if exists "bareng: keluar dari kapsul" on public.group_members;
create policy "bareng: keluar dari kapsul" on public.group_members
  for delete to authenticated using (user_id = (select auth.uid()));

-- Isi pesan, termasuk milik sendiri, baru terbaca setelah open_at.
drop policy if exists "bareng: baca setelah terbuka" on public.group_messages;
create policy "bareng: baca setelah terbuka" on public.group_messages
  for select to authenticated using (
    private.is_group_member(capsule_id)
    and exists (select 1 from public.group_capsules g where g.id = capsule_id and g.open_at <= now())
  );

drop policy if exists "bareng: tulis selama terkunci" on public.group_messages;
create policy "bareng: tulis selama terkunci" on public.group_messages
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and private.is_group_member(capsule_id)
    and exists (select 1 from public.group_capsules g where g.id = capsule_id and g.open_at > now())
  );

revoke all on public.group_capsules, public.group_members, public.group_messages from anon, authenticated;
grant select, delete on public.group_capsules to authenticated;
grant select, delete on public.group_members to authenticated;
grant select on public.group_messages to authenticated;
grant insert (capsule_id, message, audio_path) on public.group_messages to authenticated;
grant select, insert, update, delete
  on public.group_capsules, public.group_members, public.group_messages to service_role;

-- 5. FUNGSI UNTUK APLIKASI -------------------------------------------

create or replace function public.create_group_capsule(p_title text, p_open_at timestamptz, p_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Belum login' using errcode = '42501';
  end if;
  if p_open_at is null or p_open_at <= now() then
    raise exception 'Waktu buka sudah lewat' using errcode = '22023';
  end if;
  insert into public.group_capsules (owner_id, title, open_at)
  values (auth.uid(), p_title, p_open_at) returning id into v_id;
  insert into public.group_members (capsule_id, user_id, name) values (v_id, auth.uid(), p_name);
  return v_id;
end;
$$;

-- Yang terlihat oleh pemegang tautan sebelum bergabung.
create or replace function public.preview_group_invite(p_token text)
returns table (title text, open_at timestamptz, host text, members bigint)
language sql stable security definer set search_path = '' as $$
  select g.title, g.open_at,
         (select m.name from public.group_members m where m.capsule_id = g.id and m.user_id = g.owner_id),
         (select count(*) from public.group_members m where m.capsule_id = g.id)
  from public.group_capsules g where g.invite_token = p_token;
$$;

create or replace function public.join_group_capsule(p_token text, p_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_open timestamptz;
begin
  if auth.uid() is null then
    raise exception 'Belum login' using errcode = '42501';
  end if;
  -- Baris dikunci supaya batas anggota tidak terlampaui kalau banyak yang bergabung bersamaan.
  select g.id, g.open_at into v_id, v_open
  from public.group_capsules g where g.invite_token = p_token for update;
  if v_id is null then
    raise exception 'Undangan tidak ditemukan' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.group_members m where m.capsule_id = v_id and m.user_id = auth.uid()) then
    return v_id;
  end if;
  if v_open <= now() then
    raise exception 'Kapsul sudah terbuka' using errcode = '22023';
  end if;
  if (select count(*) from public.group_members m where m.capsule_id = v_id) >= 30 then
    raise exception 'Anggota sudah penuh' using errcode = '54000';
  end if;
  insert into public.group_members (capsule_id, user_id, name) values (v_id, auth.uid(), p_name);
  return v_id;
end;
$$;

-- Siapa saja yang sudah menulis, tanpa membocorkan isinya.
create or replace function public.group_capsule_status(p_capsule uuid)
returns table (user_id uuid, name text, written boolean)
language sql stable security definer set search_path = '' as $$
  select m.user_id, m.name,
         exists (select 1 from public.group_messages p where p.capsule_id = m.capsule_id and p.user_id = m.user_id)
  from public.group_members m
  where m.capsule_id = p_capsule and private.is_group_member(p_capsule)
  order by m.joined_at;
$$;

revoke execute on function
  public.create_group_capsule(text, timestamptz, text), public.join_group_capsule(text, text),
  public.group_capsule_status(uuid), public.preview_group_invite(text)
  from public, anon;
grant execute on function
  public.create_group_capsule(text, timestamptz, text), public.join_group_capsule(text, text),
  public.group_capsule_status(uuid), public.preview_group_invite(text)
  to authenticated;
grant execute on function public.preview_group_invite(text) to anon;

-- 6. REKAMAN SUARA BARENG --------------------------------------------

drop policy if exists "kapsulku: putar suara bareng setelah terbuka" on storage.objects;
create policy "kapsulku: putar suara bareng setelah terbuka" on storage.objects
  for select to authenticated using (
    bucket_id = 'suara'
    and exists (
      select 1 from public.group_messages p
      join public.group_capsules g on g.id = p.capsule_id
      where p.audio_path = objects.name
        and g.open_at <= now()
        and private.is_group_member(p.capsule_id)
        and p.created_at < objects.created_at + interval '10 minutes'
    )
  );

commit;
