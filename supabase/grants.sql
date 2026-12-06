grant usage on schema public to anon, authenticated;
grant select on public.categories, public.menu_items, public.menu_item_images, public.menu_item_options, public.restaurant_settings, public.reviews, public.coupons to anon, authenticated;
grant insert on public.newsletter_subscribers to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select, insert, update, delete on public.carts, public.cart_items to anon;
grant usage, select on all sequences in schema public to anon, authenticated;
