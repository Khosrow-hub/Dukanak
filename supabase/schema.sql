-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Create shops table
create table public.shops (
  id uuid default gen_random_uuid() primary key,
  owner_id uuid references auth.users(id) on delete cascade not null,
  owner_phone text,
  shop_name text not null,
  description text,
  city text,
  whatsapp_number text,
  wallet_number text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create products table
create table public.products (
  id uuid default gen_random_uuid() primary key,
  shop_id uuid references public.shops(id) on delete cascade not null,
  name text not null,
  description text,
  price_afn numeric not null,
  image_url text,
  category text,
  in_stock boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create orders table
create table public.orders (
  id uuid default gen_random_uuid() primary key,
  shop_id uuid references public.shops(id) on delete cascade not null,
  buyer_name text not null,
  buyer_phone text not null,
  city text,
  address text,
  notes text,
  payment_method text,
  status text default 'new',
  total numeric not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create order_items table
create table public.order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null,
  price_snapshot numeric not null,
  quantity integer not null
);

-- Enable Row Level Security on all tables
alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Policies for shops
-- Sellers can view their own shop
create policy "Sellers can view own shop" on public.shops
  for select using (auth.uid() = owner_id);

-- Sellers can insert their own shop
create policy "Sellers can insert own shop" on public.shops
  for insert with check (auth.uid() = owner_id);

-- Sellers can update their own shop
create policy "Sellers can update own shop" on public.shops
  for update using (auth.uid() = owner_id);

-- Anyone can view shops (for the public storefront)
create policy "Anyone can view shops" on public.shops
  for select using (true);

-- Policies for products
-- Sellers can manage their own products
create policy "Sellers can view own products" on public.products
  for select using (
    exists (select 1 from public.shops where shops.id = products.shop_id and shops.owner_id = auth.uid())
  );

create policy "Sellers can insert own products" on public.products
  for insert with check (
    exists (select 1 from public.shops where shops.id = products.shop_id and shops.owner_id = auth.uid())
  );

create policy "Sellers can update own products" on public.products
  for update using (
    exists (select 1 from public.shops where shops.id = products.shop_id and shops.owner_id = auth.uid())
  );

create policy "Sellers can delete own products" on public.products
  for delete using (
    exists (select 1 from public.shops where shops.id = products.shop_id and shops.owner_id = auth.uid())
  );

-- Anyone can view products (for the public storefront)
create policy "Anyone can view products" on public.products
  for select using (true);

-- Policies for orders
-- Sellers can view orders for their shops
create policy "Sellers can view own shop orders" on public.orders
  for select using (
    exists (select 1 from public.shops where shops.id = orders.shop_id and shops.owner_id = auth.uid())
  );

-- Sellers can update order status
create policy "Sellers can update own shop orders" on public.orders
  for update using (
    exists (select 1 from public.shops where shops.id = orders.shop_id and shops.owner_id = auth.uid())
  );

-- Buyers can insert orders
create policy "Buyers can insert orders" on public.orders
  for insert with check (true);

-- Policies for order_items
-- Sellers can view items for their shop orders
create policy "Sellers can view own shop order items" on public.order_items
  for select using (
    exists (
      select 1 from public.orders 
      join public.shops on shops.id = orders.shop_id 
      where orders.id = order_items.order_id and shops.owner_id = auth.uid()
    )
  );

-- Buyers can insert order items
create policy "Buyers can insert order items" on public.order_items
  for insert with check (true);