create or replace function public.get_order(p_number text, p_phone text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.orders; items jsonb; events jsonb;
begin
  select * into o from public.orders where upper(order_number) = upper(trim(p_number)) limit 1;
  if o.id is null then return jsonb_build_object('found', false); end if;
  if right(regexp_replace(coalesce(o.phone,''), '\D', '', 'g'), 9) <> right(regexp_replace(coalesce(p_phone,''), '\D', '', 'g'), 9)
     and not public.is_admin() and (auth.uid() is null or auth.uid() <> o.user_id) then
    return jsonb_build_object('found', false);
  end if;
  select coalesce(jsonb_agg(to_jsonb(i) order by i.id), '[]'::jsonb) into items from public.order_items i where i.order_id = o.id;
  select coalesce(jsonb_agg(to_jsonb(e) order by e.created_at), '[]'::jsonb) into events from public.order_status_events e where e.order_id = o.id;
  return jsonb_build_object('found', true, 'order', to_jsonb(o), 'items', items, 'events', events);
end; $$;
grant execute on function public.get_order(text, text) to anon, authenticated;

create or replace function public.track_order(p_number text, p_phone text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.orders; events jsonb;
begin
  select * into o from public.orders where upper(order_number) = upper(trim(p_number)) limit 1;
  if o.id is null then return jsonb_build_object('found', false); end if;
  if right(regexp_replace(coalesce(o.phone,''), '\D', '', 'g'), 9) <> right(regexp_replace(coalesce(p_phone,''), '\D', '', 'g'), 9)
     and not public.is_admin() and (auth.uid() is null or auth.uid() <> o.user_id) then
    return jsonb_build_object('found', false);
  end if;
  select coalesce(jsonb_agg(to_jsonb(e) order by e.created_at), '[]'::jsonb) into events from public.order_status_events e where e.order_id = o.id;
  return jsonb_build_object('found', true, 'order_number', o.order_number, 'status', o.status,
                            'customer_name', o.customer_name, 'total', o.total, 'created_at', o.created_at,
                            'estimated_minutes', o.estimated_minutes, 'events', events);
end; $$;
grant execute on function public.track_order(text, text) to anon, authenticated;
