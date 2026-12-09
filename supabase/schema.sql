-- Jalankan di Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.app_links (
  id uuid primary key default gen_random_uuid(),
  audience text not null check (audience in ('ikhwan','akhwat')),
  role text not null check (role in ('wali-kelas','pengajar')),
  name text not null,
  category text not null,
  url text not null check (url like 'https://docs.google.com/spreadsheets/%'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;
alter table public.app_links enable row level security;

-- Daftar tautan boleh dibaca pengunjung; hanya user yang terdaftar sebagai admin dapat mengubah.
create policy "Public can read app links" on public.app_links
  for select to anon, authenticated using (true);

create policy "Admins can insert app links" on public.app_links
  for insert to authenticated
  with check (exists(select 1 from public.admin_users where user_id = auth.uid()));

create policy "Admins can update app links" on public.app_links
  for update to authenticated
  using (exists(select 1 from public.admin_users where user_id = auth.uid()))
  with check (exists(select 1 from public.admin_users where user_id = auth.uid()));

create policy "Admins can delete app links" on public.app_links
  for delete to authenticated
  using (exists(select 1 from public.admin_users where user_id = auth.uid()));

-- Kebijakan admin_users: user hanya dapat membaca baris miliknya sendiri.
create policy "Admins can read own admin row" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

-- Setelah membuat akun admin melalui Authentication > Users, masukkan UUID akun itu:
-- insert into public.admin_users(user_id) values ('GANTI_DENGAN_UUID_USER_ADMIN');

-- Seed awal: jalankan setelah tabel dibuat. Berisi semua tautan yang diberikan.
