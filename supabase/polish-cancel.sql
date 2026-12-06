with pick as (
  select id from public.orders
  where order_number like 'SL-DEMO-%' and status = 'delivered'
  order by created_at desc offset 3 limit 1
)
update public.orders o set status = 'cancelled', payment_status = 'refunded', notes = 'Customer cancelled before dispatch.'
from pick where o.id = pick.id;

insert into public.order_status_events (order_id, status, note, created_at)
select o.id, 'cancelled', 'Cancelled at the customer''s request.', now() - interval '2 days'
from public.orders o
where o.status = 'cancelled'
  and not exists (select 1 from public.order_status_events e where e.order_id = o.id and e.status = 'cancelled');
