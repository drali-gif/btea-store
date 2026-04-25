-- تشغيل هذا الملف في SQL Editor في مشروع Supabase

create extension if not exists "pgcrypto";

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image_url text not null,
  pricing jsonb not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  duration text not null,
  whatsapp text not null,
  payment_method text not null,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'completed', 'cancelled')),
  created_at timestamptz default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);

alter table public.products enable row level security;
alter table public.orders enable row level security;

-- قراءة المنتجات للجميع
create policy "products_select_public"
  on public.products for select
  using (true);

-- إدراج طلبات من الواجهة (مفتاح anon)
create policy "orders_insert_public"
  on public.orders for insert
  with check (true);

-- لا تسمح للعامة بقراءة الطلبات (الإدارة عبر service role من API)
