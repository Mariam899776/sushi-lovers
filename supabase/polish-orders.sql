update public.orders set payment_status = 'paid' where status = 'delivered' and payment_method = 'cod';

insert into public.order_status_events (order_id, status, note, created_at)
select o.id, 'ready', 'Packed and ready for the courier.',
       (select min(e.created_at) from public.order_status_events e where e.order_id = o.id and e.status = 'received') + interval '20 minutes'
from public.orders o
where o.status in ('delivered','out_for_delivery')
  and not exists (select 1 from public.order_status_events e where e.order_id = o.id and e.status = 'ready')
  and exists (select 1 from public.order_status_events e where e.order_id = o.id and e.status = 'preparing');

create temp table tmp_pick as
select id, row_number() over (order by created_at desc) as rn
from public.orders where order_number like 'SL-DEMO-%' and status = 'delivered' limit 8;

update public.orders o
set status = case p.rn when 1 then 'received' when 2 then 'received' when 3 then 'confirmed' when 4 then 'confirmed'
                        when 5 then 'preparing' when 6 then 'preparing' when 7 then 'ready' else 'out_for_delivery' end,
    created_at = now() - (p.rn * 42 || ' minutes')::interval,
    updated_at = now(),
    payment_status = 'unpaid'
from tmp_pick p where o.id = p.id;

create temp table tmp_active as
select id, status, created_at from public.orders
where order_number like 'SL-DEMO-%' and status in ('received','confirmed','preparing','ready','out_for_delivery');

delete from public.order_status_events where order_id in (select id from tmp_active);

insert into public.order_status_events (order_id, status, note, created_at)
select t.id, s.status, s.note, t.created_at + (s.mins || ' minutes')::interval
from tmp_active t
join (values
  ('received','Order placed by the customer.',0),
  ('confirmed','Confirmed by the kitchen.',4),
  ('preparing','In the kitchen.',10),
  ('ready','Packed and ready for the courier.',22),
  ('out_for_delivery','With the courier.',30)
) as s(status, note, mins) on true
where s.mins <= case t.status when 'received' then 0 when 'confirmed' then 4 when 'preparing' then 10 when 'ready' then 22 else 30 end;
