
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. SHOPS TABLE
create table public.shops (
  id uuid default uuid_generate_v4() primary key,
  owner_id uuid references auth.users(id) on delete cascade not null unique,
  slug text unique not null,
  shop_name text not null,
  shop_name_local text not null,
  description text,
  city text not null,
  whatsapp_number text not null,
  wallet_number text,
  phone_verified boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. PRODUCTS TABLE
create table public.products (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references public.shops(id) on delete cascade not null,
  name text not null,
  description text,
  price_afn numeric not null check (price_afn >= 0),
  image_url text,
  category text,
  in_stock boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. ORDERS TABLE
create table public.orders (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references public.shops(id) on delete cascade not null,
  buyer_name text not null,
  buyer_phone text not null,
  city text not null,
  address text not null,
  notes text,
  payment_method text not null check (payment_method in ('cash', 'wallet')),
  status text default 'new' check (status in ('new', 'confirmed', 'delivered', 'cancelled')),
  total numeric not null check (total >= 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. ORDER ITEMS TABLE
create table public.order_items (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null,
  price_snapshot numeric not null,
  quantity integer not null check (quantity > 0)
);

-- ENABLE ROW LEVEL SECURITY
alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- RLS POLICIES

-- SHOPS: Public can read, Seller can insert/update their own
create policy "Public can view shops" on public.shops for select using (true);
create policy "Sellers can insert own shop" on public.shops for insert with check (auth.uid() = owner_id);
create policy "Sellers can update own shop" on public.shops for update using (auth.uid() = owner_id);

-- PRODUCTS: Public can read, Sellers can do everything to their own
create policy "Public can view products" on public.products for select using (true);
create policy "Sellers can insert own products" on public.products for insert with check (
  exists (select 1 from public.shops where id = shop_id and owner_id = auth.uid())
);
create policy "Sellers can update own products" on public.products for update using (
  exists (select 1 from public.shops where id = shop_id and owner_id = auth.uid())
);
create policy "Sellers can delete own products" on public.products for delete using (
  exists (select 1 from public.shops where id = shop_id and owner_id = auth.uid())
);

-- ORDERS: Anonymous can insert (place order), Seller can read/update their own
create policy "Anyone can insert orders" on public.orders for insert with check (true);
create policy "Sellers can view own orders" on public.orders for select using (
  exists (select 1 from public.shops where id = shop_id and owner_id = auth.uid())
);
create policy "Sellers can update own orders" on public.orders for update using (
  exists (select 1 from public.shops where id = shop_id and owner_id = auth.uid())
);

-- ORDER ITEMS: Anonymous can insert, Seller can view their own
create policy "Anyone can insert order items" on public.order_items for insert with check (true);
create policy "Sellers can view own order items" on public.order_items for select using (
  exists (
    select 1 from public.orders o
    join public.shops s on o.shop_id = s.id
    where o.id = order_id and s.owner_id = auth.uid()
  )
);

-- STORAGE BUCKET FOR IMAGES
insert into storage.buckets (id, name, public) values ('product_images', 'product_images', true);

-- STORAGE POLICIES
create policy "Public can view product images" on storage.objects for select using (bucket_id = 'product_images');
create policy "Sellers can upload product images" on storage.objects for insert with check (
  bucket_id = 'product_images' and auth.role() = 'authenticated'
);
create policy "Sellers can update own product images" on storage.objects for update using (
  bucket_id = 'product_images' and auth.role() = 'authenticated'
);
create policy "Sellers can delete own product images" on storage.objects for delete using (
  bucket_id = 'product_images' and auth.role() = 'authenticated'
);