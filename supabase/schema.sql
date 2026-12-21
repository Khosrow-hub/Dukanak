create extension if not exists "uuid-ossp";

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

create table public.products (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references public.shops(id) on delete cascade not null,
  name text not null,
  description text,
  price_afn numeric not null check (price_afn >= 0),
  image_url text,
  category text,
  in_stock boolean default true,
  stock_quantity integer not null default 1 check (stock_quantity >= 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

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

create table public.order_items (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null,
  price_snapshot numeric not null,
  quantity integer not null check (quantity > 0)
);

alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "Public can view shops" on public.shops for select using (true);
create policy "Sellers can insert own shop" on public.shops for insert with check (auth.uid() = owner_id);
create policy "Sellers can update own shop" on public.shops for update using (auth.uid() = owner_id);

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

create policy "Sellers can view own orders" on public.orders for select using (
  exists (select 1 from public.shops where id = shop_id and owner_id = auth.uid())
);
create policy "Sellers can update own orders" on public.orders for update using (
  exists (select 1 from public.shops where id = shop_id and owner_id = auth.uid())
);

create policy "Sellers can view own order items" on public.order_items for select using (
  exists (
    select 1 from public.orders o
    join public.shops s on o.shop_id = s.id
    where o.id = order_id and s.owner_id = auth.uid()
  )
);

insert into storage.buckets (id, name, public) values ('product_images', 'product_images', true)
on conflict (id) do nothing;

create policy "Public can view product images" on storage.objects for select using (bucket_id = 'product_images');

create policy "Sellers can upload product images"
on storage.objects for insert
with check (
  bucket_id = 'product_images'
  and auth.role() = 'authenticated'
  and exists (
    select 1 from public.shops s
    where s.id::text = split_part(storage.objects.name, '/', 1)
      and s.owner_id = auth.uid()
  )
);

create policy "Sellers can update own product images"
on storage.objects for update
using (
  bucket_id = 'product_images'
  and auth.role() = 'authenticated'
  and exists (
    select 1 from public.shops s
    where s.id::text = split_part(storage.objects.name, '/', 1)
      and s.owner_id = auth.uid()
  )
);

create policy "Sellers can delete own product images"
on storage.objects for delete
using (
  bucket_id = 'product_images'
  and auth.role() = 'authenticated'
  and exists (
    select 1 from public.shops s
    where s.id::text = split_part(storage.objects.name, '/', 1)
      and s.owner_id = auth.uid()
  )
);

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on table public.shops to authenticated;
grant select on table public.shops to anon;

grant select, insert, update, delete on table public.products to authenticated;
grant select on table public.products to anon;

grant select, insert, update, delete on table public.orders to authenticated;
grant select on table public.orders to anon;

grant select, insert, update, delete on table public.order_items to authenticated;
grant select on table public.order_items to anon;

create or replace function public.create_order(
  p_shop_id uuid,
  p_buyer_name text,
  p_buyer_phone text,
  p_city text,
  p_address text,
  p_notes text,
  p_payment_method text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_total numeric := 0;
  v_item jsonb;
  v_product_id uuid;
  v_qty int;
  v_db_product record;
begin
  if p_payment_method not in ('cash', 'wallet') then
    raise exception 'Invalid payment method';
  end if;

  if p_buyer_name is null or length(trim(p_buyer_name)) = 0 then
    raise exception 'Buyer name is required';
  end if;

  if p_buyer_phone is null or length(trim(p_buyer_phone)) = 0 then
    raise exception 'Buyer phone is required';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Order has no items';
  end if;

  insert into public.orders (
    shop_id, buyer_name, buyer_phone, city, address, notes, payment_method, status, total
  ) values (
    p_shop_id,
    trim(p_buyer_name),
    trim(p_buyer_phone),
    trim(p_city),
    trim(p_address),
    nullif(trim(coalesce(p_notes, '')), ''),
    p_payment_method,
    'new',
    0
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_product_id := (v_item->>'product_id')::uuid;
    v_qty := (v_item->>'quantity')::int;

    if v_qty is null or v_qty <= 0 then
      raise exception 'Invalid quantity';
    end if;

    select id, name, price_afn, stock_quantity, shop_id
      into v_db_product
      from public.products
      where id = v_product_id
      for update;

    if not found then
      raise exception 'Product not found';
    end if;

    if v_db_product.shop_id <> p_shop_id then
      raise exception 'Product does not belong to this shop';
    end if;

    if v_db_product.stock_quantity < v_qty then
      raise exception 'Not enough stock for %: only % left', v_db_product.name, v_db_product.stock_quantity;
    end if;

    update public.products
      set stock_quantity = stock_quantity - v_qty,
          in_stock = (stock_quantity - v_qty) > 0
      where id = v_product_id;

    insert into public.order_items (
      order_id, product_id, product_name_snapshot, price_snapshot, quantity
    ) values (
      v_order_id,
      v_db_product.id,
      v_db_product.name,
      v_db_product.price_afn,
      v_qty
    );

    v_total := v_total + (v_db_product.price_afn * v_qty);
  end loop;

  update public.orders set total = v_total where id = v_order_id;

  return v_order_id;
end;
$$;

grant execute on function public.create_order(uuid, text, text, text, text, text, text, jsonb) to anon, authenticated;