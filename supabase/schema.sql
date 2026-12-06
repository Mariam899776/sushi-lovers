-- Sushi Lovers — database schema
create extension if not exists pgcrypto;

-- ============ profiles ============
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'full_name', ''),
          new.email,
          coalesce(new.raw_user_meta_data->>'phone', ''))
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ============ categories ============
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  position int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============ menu items ============
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  price numeric(10,2) not null check (price >= 0),
  compare_at_price numeric(10,2),
  image_url text,
  ingredients text[] default '{}',
  allergens text[] default '{}',
  calories int,
  spice_level int default 0 check (spice_level between 0 and 3),
  is_featured boolean not null default false,
  is_popular boolean not null default false,
  is_new boolean not null default false,
  is_available boolean not null default true,
  rating numeric(2,1) not null default 5.0,
  review_count int not null default 0,
  prep_time int default 20,
  position int default 0,
  created_at timestamptz not null default now()
);
create index if not exists menu_items_category_idx on public.menu_items(category_id);
create index if not exists menu_items_available_idx on public.menu_items(is_available);

create table if not exists public.menu_item_images (
  id uuid primary key default gen_random_uuid(),
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  url text not null,
  position int default 0
);

create table if not exists public.menu_item_options (
  id uuid primary key default gen_random_uuid(),
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  group_name text not null,
  option_name text not null,
  price_delta numeric(10,2) not null default 0,
  is_default boolean not null default false,
  position int default 0
);
create index if not exists menu_item_options_item_idx on public.menu_item_options(menu_item_id);

-- ============ addresses ============
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text default 'Home',
  full_name text,
  phone text,
  street text,
  building text,
  area text,
  city text default 'Cairo',
  notes text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists addresses_user_idx on public.addresses(user_id);

-- ============ carts (server-side mirror) ============
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  quantity int not null default 1 check (quantity > 0),
  options jsonb default '{}'::jsonb,
  instructions text,
  created_at timestamptz not null default now()
);

-- ============ orders ============
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  phone text not null,
  email text,
  address jsonb not null default '{}'::jsonb,
  zone text,
  subtotal numeric(10,2) not null default 0,
  delivery_fee numeric(10,2) not null default 0,
  discount numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  coupon_code text,
  payment_method text not null default 'cod' check (payment_method in ('cod','card')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','pending','paid','refunded')),
  status text not null default 'received' check (status in ('received','confirmed','preparing','ready','out_for_delivery','delivered','cancelled')),
  notes text,
  estimated_minutes int default 35,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders(user_id);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_created_idx on public.orders(created_at desc);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  name text not null,
  image_url text,
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity > 0),
  options jsonb default '{}'::jsonb,
  instructions text,
  line_total numeric(10,2) not null
);
create index if not exists order_items_order_idx on public.order_items(order_id);

create table if not exists public.order_status_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists order_status_events_order_idx on public.order_status_events(order_id);

-- ============ favorites / reviews ============
create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, menu_item_id)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null default 'Guest',
  rating int not null check (rating between 1 and 5),
  comment text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists reviews_item_idx on public.reviews(menu_item_id);

-- ============ coupons ============
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text,
  type text not null check (type in ('percent','fixed')),
  value numeric(10,2) not null check (value > 0),
  min_order numeric(10,2) not null default 0,
  max_discount numeric(10,2),
  starts_at timestamptz default now(),
  expires_at timestamptz,
  usage_limit int,
  used_count int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============ settings ============
create table if not exists public.restaurant_settings (
  id int primary key default 1,
  name text not null default 'Sushi Lovers',
  tagline text default 'Discover the Art of Sushi',
  logo_url text,
  phone text default '+20 100 123 4567',
  email text default 'hello@sushilovers.eg',
  address text default '12 Road 9, Maadi, Cairo, Egypt',
  map_query text default 'Road 9, Maadi, Cairo, Egypt',
  opening_hours jsonb default '[]'::jsonb,
  delivery_fee numeric(10,2) not null default 35,
  free_delivery_threshold numeric(10,2) not null default 500,
  min_order numeric(10,2) not null default 150,
  prep_time int not null default 35,
  delivery_zones jsonb default '[]'::jsonb,
  payment_cod boolean not null default true,
  payment_card boolean not null default false,
  announcement text,
  instagram text,
  facebook text,
  whatsapp text,
  updated_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- ============ row level security ============
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.menu_item_images enable row level security;
alter table public.menu_item_options enable row level security;
alter table public.addresses enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_events enable row level security;
alter table public.favorites enable row level security;
alter table public.reviews enable row level security;
alter table public.coupons enable row level security;
alter table public.restaurant_settings enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- profiles
drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own" on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- public catalogue
drop policy if exists "categories public read" on public.categories;
create policy "categories public read" on public.categories for select using (true);
drop policy if exists "categories admin write" on public.categories;
create policy "categories admin write" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "menu items public read" on public.menu_items;
create policy "menu items public read" on public.menu_items for select using (true);
drop policy if exists "menu items admin write" on public.menu_items;
create policy "menu items admin write" on public.menu_items for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "menu images public read" on public.menu_item_images;
create policy "menu images public read" on public.menu_item_images for select using (true);
drop policy if exists "menu images admin write" on public.menu_item_images;
create policy "menu images admin write" on public.menu_item_images for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "menu options public read" on public.menu_item_options;
create policy "menu options public read" on public.menu_item_options for select using (true);
drop policy if exists "menu options admin write" on public.menu_item_options;
create policy "menu options admin write" on public.menu_item_options for all using (public.is_admin()) with check (public.is_admin());

-- addresses
drop policy if exists "addresses owner" on public.addresses;
create policy "addresses owner" on public.addresses for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- carts
drop policy if exists "carts owner" on public.carts;
create policy "carts owner" on public.carts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "cart items owner" on public.cart_items;
create policy "cart items owner" on public.cart_items for all
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()));

-- orders: read own, admins read all. Writes only through place_order() / admin updates.
drop policy if exists "orders read own" on public.orders;
create policy "orders read own" on public.orders for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "orders admin update" on public.orders;
create policy "orders admin update" on public.orders for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "orders admin delete" on public.orders;
create policy "orders admin delete" on public.orders for delete using (public.is_admin());

drop policy if exists "order items read own" on public.order_items;
create policy "order items read own" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));

drop policy if exists "order events read own" on public.order_status_events;
create policy "order events read own" on public.order_status_events for select
  using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
drop policy if exists "order events admin write" on public.order_status_events;
create policy "order events admin write" on public.order_status_events for all using (public.is_admin()) with check (public.is_admin());

-- favorites
drop policy if exists "favorites owner" on public.favorites;
create policy "favorites owner" on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- reviews: anyone reads published, signed-in users write their own
drop policy if exists "reviews public read" on public.reviews;
create policy "reviews public read" on public.reviews for select using (is_published = true or auth.uid() = user_id or public.is_admin());
drop policy if exists "reviews insert own" on public.reviews;
create policy "reviews insert own" on public.reviews for insert with check (auth.uid() = user_id);
drop policy if exists "reviews admin write" on public.reviews;
create policy "reviews admin write" on public.reviews for all using (public.is_admin()) with check (public.is_admin());

-- coupons: read active only, admin manages
drop policy if exists "coupons active read" on public.coupons;
create policy "coupons active read" on public.coupons for select using (is_active = true or public.is_admin());
drop policy if exists "coupons admin write" on public.coupons;
create policy "coupons admin write" on public.coupons for all using (public.is_admin()) with check (public.is_admin());

-- settings: public read, admin write
drop policy if exists "settings public read" on public.restaurant_settings;
create policy "settings public read" on public.restaurant_settings for select using (true);
drop policy if exists "settings admin write" on public.restaurant_settings;
create policy "settings admin write" on public.restaurant_settings for all using (public.is_admin()) with check (public.is_admin());

-- newsletter: insert only
drop policy if exists "newsletter insert" on public.newsletter_subscribers;
create policy "newsletter insert" on public.newsletter_subscribers for insert with check (true);
drop policy if exists "newsletter admin read" on public.newsletter_subscribers;
create policy "newsletter admin read" on public.newsletter_subscribers for select using (public.is_admin());

-- ============ functions ============
create or replace function public.validate_coupon(p_code text, p_subtotal numeric)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.coupons; d numeric;
begin
  select * into c from public.coupons where lower(code) = lower(trim(p_code)) limit 1;
  if c.id is null then return jsonb_build_object('valid', false, 'message', 'That code does not exist.'); end if;
  if not c.is_active then return jsonb_build_object('valid', false, 'message', 'This code is no longer active.'); end if;
  if c.starts_at is not null and c.starts_at > now() then return jsonb_build_object('valid', false, 'message', 'This code is not active yet.'); end if;
  if c.expires_at is not null and c.expires_at < now() then return jsonb_build_object('valid', false, 'message', 'This code has expired.'); end if;
  if c.usage_limit is not null and c.used_count >= c.usage_limit then return jsonb_build_object('valid', false, 'message', 'This code has reached its limit.'); end if;
  if p_subtotal < c.min_order then return jsonb_build_object('valid', false, 'message', 'Add ' || to_char(c.min_order - p_subtotal, 'FM999999') || ' EGP more to use this code.'); end if;
  if c.type = 'percent' then
    d := round(p_subtotal * c.value / 100.0, 2);
    if c.max_discount is not null then d := least(d, c.max_discount); end if;
  else
    d := least(c.value, p_subtotal);
  end if;
  return jsonb_build_object('valid', true, 'code', c.code, 'type', c.type, 'value', c.value,
                            'discount', d, 'message', 'Code applied.');
end; $$;

create or replace function public.place_order(
  p_items jsonb,
  p_customer jsonb,
  p_payment text default 'cod',
  p_coupon text default null
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  it jsonb; mi public.menu_items; s public.restaurant_settings;
  v_subtotal numeric := 0; v_delivery numeric := 0; v_discount numeric := 0;
  v_total numeric; v_order_id uuid; v_number text; v_unit numeric; v_qty int;
  v_delta numeric; v_zone_fee numeric; v_zone text; v_coupon public.coupons; v_count int;
  v_seq int;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Your cart is empty.';
  end if;
  select * into s from public.restaurant_settings where id = 1;

  -- price every line from the database, never from the client
  for it in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, least(30, coalesce((it->>'qty')::int, 1)));
    select * into mi from public.menu_items where id = (it->>'item_id')::uuid;
    if mi.id is null then raise exception 'A dish in your cart is no longer on the menu.'; end if;
    if not mi.is_available then raise exception '% is sold out right now.', mi.name; end if;

    v_unit := mi.price;
    select coalesce(sum(o.price_delta), 0) into v_delta
      from jsonb_array_elements(coalesce(it->'options', '[]'::jsonb)) opt
      join public.menu_item_options o
        on o.menu_item_id = mi.id
       and o.group_name = (opt->>'group')
       and o.option_name = (opt->>'name');
    v_unit := v_unit + coalesce(v_delta, 0);
    v_subtotal := v_subtotal + v_unit * v_qty;
  end loop;

  if v_subtotal < coalesce(s.min_order, 0) then
    raise exception 'Minimum order is % EGP.', to_char(s.min_order, 'FM999999');
  end if;

  if p_coupon is not null and length(trim(p_coupon)) > 0 then
    select * into v_coupon from public.coupons where lower(code) = lower(trim(p_coupon)) limit 1;
    if v_coupon.id is null or not v_coupon.is_active
       or (v_coupon.expires_at is not null and v_coupon.expires_at < now())
       or (v_coupon.starts_at is not null and v_coupon.starts_at > now())
       or (v_coupon.usage_limit is not null and v_coupon.used_count >= v_coupon.usage_limit)
       or v_subtotal < v_coupon.min_order then
      raise exception 'That discount code cannot be used on this order.';
    end if;
    if v_coupon.type = 'percent' then
      v_discount := round(v_subtotal * v_coupon.value / 100.0, 2);
      if v_coupon.max_discount is not null then v_discount := least(v_discount, v_coupon.max_discount); end if;
    else
      v_discount := least(v_coupon.value, v_subtotal);
    end if;
    update public.coupons set used_count = used_count + 1 where id = v_coupon.id;
  end if;

  v_zone := nullif(trim(coalesce(p_customer->>'zone', '')), '');
  v_delivery := coalesce(s.delivery_fee, 0);
  if v_zone is not null and jsonb_typeof(s.delivery_zones) = 'array' then
    select (z->>'fee')::numeric into v_zone_fee
      from jsonb_array_elements(s.delivery_zones) z
     where lower(z->>'name') = lower(v_zone) limit 1;
    if v_zone_fee is not null then v_delivery := v_zone_fee; end if;
  end if;
  if v_subtotal >= coalesce(s.free_delivery_threshold, 0) then v_delivery := 0; end if;

  v_total := greatest(0, v_subtotal - v_discount) + v_delivery;

  select count(*) + 1 into v_seq from public.orders where created_at::date = current_date;
  v_number := 'SL-' || to_char(now(), 'YYMMDD') || '-' || lpad(v_seq::text, 4, '0');

  insert into public.orders (order_number, user_id, customer_name, phone, email, address, zone,
                             subtotal, delivery_fee, discount, total, coupon_code,
                             payment_method, payment_status, status, notes, estimated_minutes)
  values (v_number, auth.uid(),
          coalesce(nullif(p_customer->>'name',''), 'Guest'),
          coalesce(p_customer->>'phone',''),
          nullif(p_customer->>'email',''),
          coalesce(p_customer->'address', '{}'::jsonb),
          v_zone, v_subtotal, v_delivery, v_discount, v_total,
          case when v_discount > 0 then upper(trim(p_coupon)) else null end,
          case when p_payment = 'card' then 'card' else 'cod' end,
          'unpaid', 'received', nullif(p_customer->>'notes',''),
          coalesce(s.prep_time, 35) + 15)
  returning id into v_order_id;

  for it in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, least(30, coalesce((it->>'qty')::int, 1)));
    select * into mi from public.menu_items where id = (it->>'item_id')::uuid;
    v_unit := mi.price;
    select coalesce(sum(o.price_delta), 0) into v_delta
      from jsonb_array_elements(coalesce(it->'options', '[]'::jsonb)) opt
      join public.menu_item_options o
        on o.menu_item_id = mi.id
       and o.group_name = (opt->>'group')
       and o.option_name = (opt->>'name');
    v_unit := v_unit + coalesce(v_delta, 0);
    insert into public.order_items (order_id, menu_item_id, name, image_url, unit_price, quantity, options, instructions, line_total)
    values (v_order_id, mi.id, mi.name, mi.image_url, v_unit, v_qty,
            coalesce(it->'options', '[]'::jsonb), nullif(it->>'instructions',''), v_unit * v_qty);
  end loop;

  insert into public.order_status_events (order_id, status, note) values (v_order_id, 'received', 'Order placed by the customer.');

  return jsonb_build_object('id', v_order_id, 'order_number', v_number, 'subtotal', v_subtotal,
                            'delivery_fee', v_delivery, 'discount', v_discount, 'total', v_total,
                            'status', 'received', 'estimated_minutes', coalesce(s.prep_time, 35) + 15);
end; $$;

grant execute on function public.validate_coupon(text, numeric) to anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb, text, text) to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- storage bucket for dish photos
insert into storage.buckets (id, name, public) values ('menu-images', 'menu-images', true)
on conflict (id) do nothing;

drop policy if exists "menu images public" on storage.objects;
create policy "menu images public" on storage.objects for select using (bucket_id = 'menu-images');
drop policy if exists "menu images admin upload" on storage.objects;
create policy "menu images admin upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'menu-images' and public.is_admin());
drop policy if exists "menu images admin update" on storage.objects;
create policy "menu images admin update" on storage.objects for update to authenticated
  using (bucket_id = 'menu-images' and public.is_admin());
