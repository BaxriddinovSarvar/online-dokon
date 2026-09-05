-- =============================================================
--  Online Do'kon — Supabase ma'lumotlar bazasi tuzilishi
--  SQL Editor -> New query -> shu kodni to'liq qo'ying -> Run.
--  Qayta ishga tushirsa bo'ladi (idempotent).
--
--  ROLLAR:
--    admin     — faqat 1 kishi. Mahsulot + sotuvchilarni boshqaradi.
--    seller    — admin tomonidan tayinlanadi. Mahsulot qo'sha/tahrirlaydi.
--    customer  — saytdan o'zi ro'yxatdan o'tadi. Faqat xarid qiladi.
-- =============================================================

-- 1) Mahsulotlar jadvali ---------------------------------------
create table if not exists public.products (
  id          uuid        primary key default gen_random_uuid(),
  name        text        not null,
  price       numeric     not null check (price >= 0),
  image_url   text        not null,
  description text        not null,
  created_at  timestamptz not null default now()
);

-- 2) Profillar jadvali (foydalanuvchi roli) -------------------
create table if not exists public.profiles (
  id         uuid        primary key references auth.users(id) on delete cascade,
  email      text,
  role       text        not null default 'customer'
                         check (role in ('admin', 'seller', 'customer')),
  created_at timestamptz not null default now()
);

-- eski 'user' rolini 'customer' ga o'tkazamiz + default'ni yangilaymiz
alter table public.profiles alter column role set default 'customer';
update public.profiles set role = 'customer' where role = 'user';

-- FAQAT 1 ADMIN: DB darajasida kafolat
create unique index if not exists profiles_single_admin
  on public.profiles (role) where role = 'admin';

alter table public.profiles enable row level security;

-- 3) Yordamchi funksiyalar (RLS rekursiyasini oldini oladi) ---
create or replace function public.is_admin()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.is_staff()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'seller')
  );
$$;

-- 4) profiles RLS -------------------------------------------------
drop policy if exists "profiles_select_own"        on public.profiles;
drop policy if exists "profiles_admin_select_all"  on public.profiles;
drop policy if exists "profiles_admin_update"      on public.profiles;

-- har kim o'z profilini ko'radi
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (auth.uid() = id);

-- admin hamma profilni ko'radi (sotuvchilarni topish uchun)
create policy "profiles_admin_select_all" on public.profiles
  for select to authenticated using (public.is_admin());

-- faqat admin rolni o'zgartiradi va HECH QACHON 'admin' qila olmaydi
-- (yangi admin faqat shu SQL Editor orqali tayinlanadi)
create policy "profiles_admin_update" on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin() and role in ('customer', 'seller'));

-- 5) Signup'da avtomatik profil (role = 'customer') -----------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- mavjud foydalanuvchilar uchun profil
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

-- 6) products RLS: o'qish hammaga, yozish faqat STAFF (admin+seller)
alter table public.products enable row level security;

drop policy if exists "Public can read products"          on public.products;
drop policy if exists "products_select"                   on public.products;
drop policy if exists "Authenticated can insert products" on public.products;
drop policy if exists "Authenticated can update products" on public.products;
drop policy if exists "Authenticated can delete products" on public.products;
drop policy if exists "products_insert"                   on public.products;
drop policy if exists "products_update"                   on public.products;
drop policy if exists "products_delete"                   on public.products;
drop policy if exists "products_admin_insert"             on public.products;
drop policy if exists "products_admin_update"             on public.products;
drop policy if exists "products_admin_delete"             on public.products;

create policy "products_select" on public.products
  for select using (true);

create policy "products_staff_insert" on public.products
  for insert to authenticated with check (public.is_staff());

create policy "products_staff_update" on public.products
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "products_staff_delete" on public.products
  for delete to authenticated using (public.is_staff());

-- 7) Namuna mahsulotlar (ixtiyoriy) --------------------------
insert into public.products (name, price, image_url, description) values
  ('Simsiz quloqchin (Wireless)', 349000,
   'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
   'Bluetooth 5.3, faol shovqinni bostirish (ANC), 30 soatgacha ishlash vaqti.'),
  ('Smart soat Series 7', 1290000,
   'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
   'AMOLED displey, yurak urishi va SpO2 sensori, GPS, 50m suvga chidamlilik.'),
  ('Mexanik klaviatura RGB', 520000,
   'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80',
   'Hot-swap switch''lar, to''liq RGB yoritish, alyuminiy korpus.')
on conflict do nothing;

notify pgrst, 'reload schema';

-- =============================================================
--  YAGONA ADMINni tayinlash (bir marta):
--  Avval o'sha odam saytdan ro'yxatdan o'tsin, keyin:
--
--    update public.profiles set role = 'admin'
--    where email = 'okeyo7016@gmail.com';
--
--  Sotuvchilarni admin sayt ichidagi "Admin panel" dan qo'shadi
--  (yoki qo'lda:  update public.profiles set role='seller' where email='...';)
--
--  Tekshirish:
--    select email, role from public.profiles order by role, created_at;
-- =============================================================
