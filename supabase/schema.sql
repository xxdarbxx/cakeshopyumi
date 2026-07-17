-- ============================================================================
-- Yumi's Cake Shop — Supabase schema (tables, RLS policies, storage buckets)
-- Run this in the Supabase SQL Editor (Dashboard -> SQL Editor -> New query).
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- profiles: extends auth.users with role/display info for admin staff
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'staff' check (role in ('admin', 'staff')),
  avatar_url text,
  created_at timestamptz not null default now()
);

-- auto-create a profile row whenever a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', new.email));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text not null unique,
  description text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10,2) not null default 0,
  image_url text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);

-- ---------------------------------------------------------------------------
-- customers
-- ---------------------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default uuid_generate_v4(),
  full_name text not null,
  email text,
  phone text,
  address text,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- orders / order_items
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  order_number text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled')),
  total_amount numeric(10,2) not null default 0,
  order_date timestamptz not null default now(),
  fulfillment_date date,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  quantity int not null default 1,
  unit_price numeric(10,2) not null default 0,
  subtotal numeric(10,2) not null default 0
);

create index if not exists idx_order_items_order on public.order_items(order_id);

-- ---------------------------------------------------------------------------
-- testimonials / gallery / faqs
-- ---------------------------------------------------------------------------
create table if not exists public.testimonials (
  id uuid primary key default uuid_generate_v4(),
  customer_name text not null,
  rating int not null default 5 check (rating between 1 and 5),
  message text not null,
  avatar_url text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id uuid primary key default uuid_generate_v4(),
  image_url text not null,
  caption text,
  category text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default uuid_generate_v4(),
  question text not null,
  answer text not null,
  sort_order int not null default 0,
  is_published boolean not null default true
);

-- ---------------------------------------------------------------------------
-- messages: public contact form submissions
-- ---------------------------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text not null,
  phone text,
  subject text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- activity_logs / notifications
-- ---------------------------------------------------------------------------
create table if not exists public.activity_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  message text,
  type text not null default 'info',
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Row Level Security
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.testimonials enable row level security;
alter table public.gallery enable row level security;
alter table public.faqs enable row level security;
alter table public.messages enable row level security;
alter table public.activity_logs enable row level security;
alter table public.notifications enable row level security;

-- profiles: users can read their own profile; admins can read all
create policy "profiles_select_own_or_admin" on public.profiles for select
  using (auth.uid() = id or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- staff can update their own name/avatar, but the WITH CHECK blocks them from
-- changing their own `role` column (it must match the value already stored)
create policy "profiles_update_self_non_role" on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

-- only admins can update any profile's role (or any other field, on any row)
create policy "profiles_update_admin" on public.profiles for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- public read access for storefront content
create policy "categories_public_read" on public.categories for select using (true);
create policy "products_public_read" on public.products for select using (is_active = true);
create policy "testimonials_public_read" on public.testimonials for select using (is_published = true);
create policy "gallery_public_read" on public.gallery for select using (true);
create policy "faqs_public_read" on public.faqs for select using (is_published = true);

-- public contact form: anyone can insert a message, nobody but staff can read
create policy "messages_public_insert" on public.messages for insert with check (true);

-- authenticated (admin/staff) full access to everything
create policy "categories_admin_all" on public.categories for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "products_admin_all" on public.products for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "customers_admin_all" on public.customers for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "orders_admin_all" on public.orders for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "order_items_admin_all" on public.order_items for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "testimonials_admin_all" on public.testimonials for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "gallery_admin_all" on public.gallery for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "faqs_admin_all" on public.faqs for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "messages_admin_all" on public.messages for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "activity_logs_admin_all" on public.activity_logs for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');
create policy "notifications_admin_all" on public.notifications for all
  using (auth.role() = 'authenticated') with check (auth.role() = 'authenticated');

-- ============================================================================
-- Storage buckets (public read, authenticated write)
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true),
       ('gallery-images', 'gallery-images', true),
       ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "storage_public_read" on storage.objects for select
  using (bucket_id in ('product-images', 'gallery-images', 'avatars'));

create policy "storage_authenticated_write" on storage.objects for insert
  with check (bucket_id in ('product-images', 'gallery-images', 'avatars') and auth.role() = 'authenticated');

create policy "storage_authenticated_update" on storage.objects for update
  using (bucket_id in ('product-images', 'gallery-images', 'avatars') and auth.role() = 'authenticated');

create policy "storage_authenticated_delete" on storage.objects for delete
  using (bucket_id in ('product-images', 'gallery-images', 'avatars') and auth.role() = 'authenticated');
