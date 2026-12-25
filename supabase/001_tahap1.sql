-- KapsulKu, tahap 1: tabel, RLS, hak akses, dan fungsi buat kapsul.
-- Jalankan sekali di Supabase > SQL Editor.

begin;

-- 1. TABEL -----------------------------------------------------------

create table public.wrapped (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid()
             references auth.users (id) on delete cascade,
  year       int  not null check (year between 2000 and 2100),
  answers    jsonb not null default '{}'::jsonb
             check (jsonb_typeof(answers) = 'object'),
  created_at timestamptz not null default now(),
  unique (user_id, year)
);

create table public.capsules (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid()
             references auth.users (id) on delete cascade,
  title      text not null check (char_length(btrim(title)) between 1 and 100),
  open_at    timestamptz not null,
  created_at timestamptz not null default now()
);

create index capsules_user_open_idx on public.capsules (user_id, open_at);

create table public.capsule_contents (
  capsule_id uuid primary key
             references public.capsules (id) on delete cascade,
  message    text not null check (char_length(btrim(message)) between 1 and 10000)
);

-- 2. RLS -------------------------------------------------------------

alter table public.wrapped          enable row level security;
alter table public.capsules         enable row level security;
alter table public.capsule_contents enable row level security;

-- wrapped: pemilik bebas mengelola datanya sendiri
create policy "wrapped: lihat milik sendiri" on public.wrapped
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "wrapped: buat milik sendiri" on public.wrapped
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "wrapped: ubah milik sendiri" on public.wrapped
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "wrapped: hapus milik sendiri" on public.wrapped
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- capsules: sengaja tanpa policy UPDATE, supaya open_at tidak bisa dimajukan
create policy "capsules: lihat milik sendiri" on public.capsules
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "capsules: buat milik sendiri" on public.capsules
  for insert to authenticated
  with check ((select auth.uid()) = user_id and open_at > now());

create policy "capsules: hapus milik sendiri" on public.capsules
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- capsule_contents: hanya terbaca pemilik, dan hanya setelah open_at
create policy "isi: baca setelah terbuka" on public.capsule_contents
  for select to authenticated
  using (exists (
    select 1 from public.capsules c
    where c.id = capsule_id
      and c.user_id = (select auth.uid())
      and c.open_at <= now()
  ));

create policy "isi: tulis selama terkunci" on public.capsule_contents
  for insert to authenticated
  with check (exists (
    select 1 from public.capsules c
    where c.id = capsule_id
      and c.user_id = (select auth.uid())
      and c.open_at > now()
  ));

-- 3. HAK AKSES -------------------------------------------------------
-- Cabut semua dulu, lalu beri seperlunya. anon (belum login) tidak dapat apa pun.

revoke all on public.wrapped, public.capsules, public.capsule_contents
  from anon, authenticated;

grant select, insert, update, delete on public.wrapped          to authenticated;
grant select, insert, delete         on public.capsules         to authenticated;
grant select, insert                 on public.capsule_contents to authenticated;

grant select, insert, update, delete
  on public.wrapped, public.capsules, public.capsule_contents to service_role;

-- 4. FUNGSI BUAT KAPSUL ----------------------------------------------
-- Menyimpan kapsul dan isinya dalam satu transaksi: berhasil dua-duanya
-- atau batal dua-duanya. Tetap tunduk pada RLS (security invoker).

create function public.create_capsule(
  p_title   text,
  p_message text,
  p_open_at timestamptz
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  insert into public.capsules (title, open_at)
  values (p_title, p_open_at)
  returning id into v_id;

  insert into public.capsule_contents (capsule_id, message)
  values (v_id, p_message);

  return v_id;
end;
$$;

revoke execute on function public.create_capsule(text, text, timestamptz)
  from public, anon;
grant execute on function public.create_capsule(text, text, timestamptz)
  to authenticated;

commit;
