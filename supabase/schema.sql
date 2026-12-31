-- Dukanak full database schema
-- Run this once on a fresh Supabase project to recreate everything.

create extension if not exists "uuid-ossp";

-- =========================================================
-- 1. TABLES
-- =========================================================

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
  plan text not null default 'free' check (plan in ('free', 'pro', 'business')),
  plan_expires_at timestamp with time zone,
  is_suspended boolean not null default false,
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

create table public.categories (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references public.shops(id) on delete cascade not null,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (shop_id, name)
);

create table public.product_variants (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid references public.products(id) on delete cascade not null,
  name text not null,
  price_afn numeric not null check (price_afn >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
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
  variant_id uuid references public.product_variants(id) on delete set null,
  variant_name_snapshot text,
  product_name_snapshot text not null,
  price_snapshot numeric not null,
  quantity integer not null check (quantity > 0)
);

create table public.platform_admins (
  user_id uuid references auth.users(id) on delete cascade primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.subscription_payments (
  id uuid default uuid_generate_v4() primary key,
  shop_id uuid references public.shops(id) on delete cascade not null,
  plan text not null check (plan in ('pro', 'business')),
  amount numeric not null check (amount > 0),
  reference text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  reviewed_at timestamp with time zone,
  reviewed_by uuid references auth.users(id) on delete set null
);

create table public.audit_logs (
  id uuid default uuid_generate_v4() primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id uuid,
  details jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =========================================================
-- 2. INDEXES
-- =========================================================

create index idx_products_shop on public.products(shop_id);
create index idx_products_shop_category on public.products(shop_id, category);
create index idx_categories_shop on public.categories(shop_id);
create index idx_variants_product on public.product_variants(product_id);
create index idx_orders_shop_created on public.orders(shop_id, created_at desc);
create index idx_orders_shop_status on public.orders(shop_id, status);
create index idx_order_items_order on public.order_items(order_id);
create index idx_payments_shop on public.subscription_payments(shop_id);
create index idx_payments_status on public.subscription_payments(status);
create index idx_audit_logs_created on public.audit_logs(created_at desc);
create index idx_audit_logs_target on public.audit_logs(target_type, target_id);

-- =========================================================
-- 3. VIEWS
-- =========================================================

create or replace view public.public_shops as
select
  id,
  slug,
  shop_name,
  shop_name_local,
  description,
  city,
  whatsapp_number,
  wallet_number,
  is_suspended
from public.shops;

-- =========================================================
-- 4. ROW LEVEL SECURITY
-- =========================================================

alter table public.shops enable row level security;
alter table public.products enable row level security;
alter table public.categories enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.platform_admins enable row level security;
alter table public.subscription_payments enable row level security;
alter table public.audit_logs enable row level security;

-- =========================================================
-- 5. HELPER FUNCTIONS
-- =========================================================

create or replace function public.is_platform_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.platform_admins pa
    where pa.user_id = auth.uid()
  );
$$;

grant execute on function public.is_platform_admin() to authenticated;

create or replace function public.is_shop_owner(p_shop_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.shops s
    where s.id = p_shop_id and s.owner_id = auth.uid()
  );
$$;

grant execute on function public.is_shop_owner(uuid) to authenticated;

-- =========================================================
-- 6. POLICIES
-- =========================================================

-- SHOPS
create policy "Sellers and admins can view shops"
on public.shops for select
using (auth.uid() = owner_id or public.is_platform_admin());

create policy "Sellers can insert own shop"
on public.shops for insert
with check (auth.uid() = owner_id);

create policy "Sellers can update own shop"
on public.shops for update
using (auth.uid() = owner_id);

-- PRODUCTS (read via public_shops to avoid recursion with shops RLS)
create policy "Public can view products"
on public.products for select
using (
  exists (
    select 1 from public.public_shops s
    where s.id = shop_id and s.is_suspended = false
  )
);

create policy "Sellers can insert own products"
on public.products for insert
with check (public.is_shop_owner(shop_id));

create policy "Sellers can update own products"
on public.products for update
using (public.is_shop_owner(shop_id));

create policy "Sellers can delete own products"
on public.products for delete
using (public.is_shop_owner(shop_id));

-- CATEGORIES
create policy "Public can view categories"
on public.categories for select
using (
  exists (
    select 1 from public.public_shops s
    where s.id = shop_id and s.is_suspended = false
  )
);

create policy "Sellers can insert own categories"
on public.categories for insert
with check (public.is_shop_owner(shop_id));

create policy "Sellers can update own categories"
on public.categories for update
using (public.is_shop_owner(shop_id));

create policy "Sellers can delete own categories"
on public.categories for delete
using (public.is_shop_owner(shop_id));

-- VARIANTS
create policy "Public can view variants"
on public.product_variants for select
using (
  exists (
    select 1 from public.products p
    join public.public_shops s on s.id = p.shop_id
    where p.id = product_id and s.is_suspended = false
  )
);

create policy "Sellers can insert own variants"
on public.product_variants for insert
with check (
  exists (
    select 1 from public.products p
    where p.id = product_id and public.is_shop_owner(p.shop_id)
  )
);

create policy "Sellers can update own variants"
on public.product_variants for update
using (
  exists (
    select 1 from public.products p
    where p.id = product_id and public.is_shop_owner(p.shop_id)
  )
);

create policy "Sellers can delete own variants"
on public.product_variants for delete
using (
  exists (
    select 1 from public.products p
    where p.id = product_id and public.is_shop_owner(p.shop_id)
  )
);

-- ORDERS
create policy "Sellers can view own orders"
on public.orders for select
using (public.is_shop_owner(shop_id));

create policy "Sellers can update own orders"
on public.orders for update
using (public.is_shop_owner(shop_id));

-- ORDER ITEMS
create policy "Sellers can view own order items"
on public.order_items for select
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and public.is_shop_owner(o.shop_id)
  )
);

-- PLATFORM ADMINS
create policy "Admins can view admin list"
on public.platform_admins for select
using (public.is_platform_admin());

-- SUBSCRIPTION PAYMENTS
create policy "Sellers can insert own payment"
on public.subscription_payments for insert
with check (public.is_shop_owner(shop_id));

create policy "Sellers can view own payments"
on public.subscription_payments for select
using (public.is_shop_owner(shop_id));

create policy "Admins can view all payments"
on public.subscription_payments for select
using (public.is_platform_admin());

create policy "Admins can update payments"
on public.subscription_payments for update
using (public.is_platform_admin());

-- AUDIT LOGS
create policy "Admins can view audit logs"
on public.audit_logs for select
using (public.is_platform_admin());

-- =========================================================
-- 7. GRANTS
-- =========================================================

grant usage on schema public to anon, authenticated;

grant select on public.public_shops to anon, authenticated;

grant select, insert, update, delete on table public.shops to authenticated;

grant select, insert, update, delete on table public.products to authenticated;
grant select on table public.products to anon;

grant select, insert, update, delete on table public.categories to authenticated;
grant select on table public.categories to anon;

grant select, insert, update, delete on table public.product_variants to authenticated;
grant select on table public.product_variants to anon;

grant select, insert, update, delete on table public.orders to authenticated;
grant select on table public.orders to anon;

grant select, insert, update, delete on table public.order_items to authenticated;
grant select on table public.order_items to anon;

grant select, insert, update, delete on table public.platform_admins to authenticated;

grant select, insert, update on table public.subscription_payments to authenticated;

grant select on table public.audit_logs to authenticated;

-- =========================================================
-- 8. TRIGGERS
-- =========================================================

-- Product limit by plan
create or replace function public.enforce_product_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plan text;
  v_expires timestamp with time zone;
  v_count int;
  v_limit int;
begin
  select plan, plan_expires_at into v_plan, v_expires
    from public.shops where id = new.shop_id;

  if v_plan is null then
    raise exception 'Shop not found';
  end if;

  if v_expires is not null and v_expires < now() then
    v_plan := 'free';
  end if;

  if v_plan = 'free' then
    v_limit := 20;
  elsif v_plan = 'pro' then
    v_limit := 200;
  else
    v_limit := null;
  end if;

  if v_limit is not null then
    select count(*) into v_count from public.products where shop_id = new.shop_id;
    if v_count >= v_limit then
      raise exception 'Product limit reached for your plan (%)', v_plan;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists enforce_product_limit_trigger on public.products;

create trigger enforce_product_limit_trigger
before insert on public.products
for each row execute function public.enforce_product_limit();

-- Cancelled order guard
create or replace function public.guard_cancelled_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status = 'cancelled' and new.status <> 'cancelled' then
    raise exception 'A cancelled order cannot be changed back.';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_cancelled_order_trigger on public.orders;

create trigger guard_cancelled_order_trigger
before update on public.orders
for each row execute function public.guard_cancelled_order();

-- =========================================================
-- 9. FUNCTIONS
-- =========================================================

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
  v_variant_id uuid;
  v_qty int;
  v_total_qty int := 0;
  v_line_count int;
  v_db_product record;
  v_db_variant record;
  v_suspended boolean;
  v_price numeric;
  v_variant_name text;
  v_recent_count int;
  v_clean_phone text;
begin
  select is_suspended into v_suspended from public.shops where id = p_shop_id;
  if v_suspended is null then
    raise exception 'Shop not found';
  end if;
  if v_suspended then
    raise exception 'This shop is currently unavailable';
  end if;

  if p_payment_method not in ('cash', 'wallet') then
    raise exception 'Invalid payment method';
  end if;

  if p_buyer_name is null or length(trim(p_buyer_name)) = 0 then
    raise exception 'Buyer name is required';
  end if;
  if length(trim(p_buyer_name)) > 100 then
    raise exception 'Buyer name is too long';
  end if;

  if p_buyer_phone is null or length(trim(p_buyer_phone)) = 0 then
    raise exception 'Buyer phone is required';
  end if;
  if length(trim(p_buyer_phone)) > 30 then
    raise exception 'Buyer phone is too long';
  end if;

  if length(coalesce(p_city, '')) > 100 then
    raise exception 'City is too long';
  end if;
  if length(coalesce(p_address, '')) > 500 then
    raise exception 'Address is too long';
  end if;
  if length(coalesce(p_notes, '')) > 1000 then
    raise exception 'Notes are too long';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Order has no items';
  end if;

  v_line_count := jsonb_array_length(p_items);
  if v_line_count > 30 then
    raise exception 'Too many different items in one order';
  end if;

  v_clean_phone := regexp_replace(trim(p_buyer_phone), '[^0-9]', '', 'g');

  select count(*) into v_recent_count
    from public.orders
    where shop_id = p_shop_id
      and regexp_replace(buyer_phone, '[^0-9]', '', 'g') = v_clean_phone
      and created_at > now() - interval '1 hour';

  if v_recent_count >= 10 then
    raise exception 'Too many orders from this phone in the last hour. Please contact the shop on WhatsApp.';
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
    v_variant_id := nullif(v_item->>'variant_id', '')::uuid;
    v_qty := (v_item->>'quantity')::int;

    if v_qty is null or v_qty <= 0 then
      raise exception 'Invalid quantity';
    end if;
    if v_qty > 999 then
      raise exception 'Quantity too large';
    end if;

    v_total_qty := v_total_qty + v_qty;
    if v_total_qty > 50 then
      raise exception 'Too many items in one order';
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

    if v_variant_id is not null then
      select id, name, price_afn, stock_quantity, product_id
        into v_db_variant
        from public.product_variants
        where id = v_variant_id
        for update;

      if not found then
        raise exception 'Variant not found';
      end if;

      if v_db_variant.product_id <> v_product_id then
        raise exception 'Variant does not belong to this product';
      end if;

      if v_db_variant.stock_quantity < v_qty then
        raise exception 'Not enough stock for %: only % left', v_db_variant.name, v_db_variant.stock_quantity;
      end if;

      update public.product_variants
        set stock_quantity = stock_quantity - v_qty
        where id = v_variant_id;

      v_price := v_db_variant.price_afn;
      v_variant_name := v_db_variant.name;
    else
      if v_db_product.stock_quantity < v_qty then
        raise exception 'Not enough stock for %: only % left', v_db_product.name, v_db_product.stock_quantity;
      end if;

      update public.products
        set stock_quantity = stock_quantity - v_qty,
            in_stock = (stock_quantity - v_qty) > 0
        where id = v_product_id;

      v_price := v_db_product.price_afn;
      v_variant_name := null;
    end if;

    insert into public.order_items (
      order_id, product_id, variant_id, variant_name_snapshot,
      product_name_snapshot, price_snapshot, quantity
    ) values (
      v_order_id,
      v_product_id,
      v_variant_id,
      v_variant_name,
      v_db_product.name,
      v_price,
      v_qty
    );

    v_total := v_total + (v_price * v_qty);
  end loop;

  update public.orders set total = v_total where id = v_order_id;

  return v_order_id;
end;
$$;

grant execute on function public.create_order(uuid, text, text, text, text, text, text, jsonb) to anon, authenticated;

create or replace function public.cancel_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order record;
  v_item record;
begin
  select o.id, o.shop_id, o.status, s.owner_id
    into v_order
    from public.orders o
    join public.shops s on s.id = o.shop_id
    where o.id = p_order_id;

  if not found then
    raise exception 'Order not found';
  end if;

  if v_order.owner_id <> auth.uid() then
    raise exception 'Not allowed';
  end if;

  if v_order.status = 'cancelled' then
    return;
  end if;

  for v_item in
    select product_id, variant_id, quantity
      from public.order_items
      where order_id = p_order_id
  loop
    if v_item.variant_id is not null then
      update public.product_variants
        set stock_quantity = stock_quantity + v_item.quantity
        where id = v_item.variant_id;
    elsif v_item.product_id is not null then
      update public.products
        set stock_quantity = stock_quantity + v_item.quantity,
            in_stock = (stock_quantity + v_item.quantity) > 0
        where id = v_item.product_id;
    end if;
  end loop;

  update public.orders
    set status = 'cancelled'
    where id = p_order_id;
end;
$$;

grant execute on function public.cancel_order(uuid) to authenticated;

create or replace function public.approve_payment(p_payment_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment record;
  v_shop record;
  v_base timestamp with time zone;
begin
  if not public.is_platform_admin() then
    raise exception 'Not allowed';
  end if;

  select * into v_payment
    from public.subscription_payments
    where id = p_payment_id
    for update;

  if not found then
    raise exception 'Payment not found';
  end if;

  if v_payment.status <> 'pending' then
    raise exception 'Payment already reviewed';
  end if;

  select * into v_shop
    from public.shops
    where id = v_payment.shop_id
    for update;

  if not found then
    raise exception 'Shop not found';
  end if;

  if v_shop.plan_expires_at is not null and v_shop.plan_expires_at > now() then
    v_base := v_shop.plan_expires_at;
  else
    v_base := now();
  end if;

  update public.shops
    set plan = v_payment.plan,
        plan_expires_at = v_base + interval '1 month'
    where id = v_payment.shop_id;

  update public.subscription_payments
    set status = 'approved',
        reviewed_at = now(),
        reviewed_by = auth.uid()
    where id = p_payment_id;

  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (
    auth.uid(),
    'approve_payment',
    'subscription_payment',
    p_payment_id,
    jsonb_build_object(
      'shop_id', v_payment.shop_id,
      'plan', v_payment.plan,
      'amount', v_payment.amount
    )
  );
end;
$$;

grant execute on function public.approve_payment(uuid) to authenticated;

create or replace function public.reject_payment(p_payment_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment record;
begin
  if not public.is_platform_admin() then
    raise exception 'Not allowed';
  end if;

  select * into v_payment
    from public.subscription_payments
    where id = p_payment_id
    for update;

  if not found then
    raise exception 'Payment not found';
  end if;

  if v_payment.status <> 'pending' then
    raise exception 'Payment already reviewed';
  end if;

  update public.subscription_payments
    set status = 'rejected',
        reviewed_at = now(),
        reviewed_by = auth.uid()
    where id = p_payment_id;

  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (
    auth.uid(),
    'reject_payment',
    'subscription_payment',
    p_payment_id,
    jsonb_build_object(
      'shop_id', v_payment.shop_id,
      'plan', v_payment.plan,
      'amount', v_payment.amount
    )
  );
end;
$$;

grant execute on function public.reject_payment(uuid) to authenticated;

create or replace function public.set_shop_suspended(p_shop_id uuid, p_suspended boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_platform_admin() then
    raise exception 'Not allowed';
  end if;

  update public.shops
    set is_suspended = p_suspended
    where id = p_shop_id;

  if not found then
    raise exception 'Shop not found';
  end if;

  insert into public.audit_logs (actor_id, action, target_type, target_id, details)
  values (
    auth.uid(),
    case when p_suspended then 'suspend_shop' else 'reactivate_shop' end,
    'shop',
    p_shop_id,
    jsonb_build_object('is_suspended', p_suspended)
  );
end;
$$;

grant execute on function public.set_shop_suspended(uuid, boolean) to authenticated;

-- =========================================================
-- 10. STORAGE
-- =========================================================

insert into storage.buckets (id, name, public)
values ('product_images', 'product_images', true)
on conflict (id) do nothing;

create policy "Public can view product images"
on storage.objects for select
using (bucket_id = 'product_images');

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