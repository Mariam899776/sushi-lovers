import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { CheckCircle2, Clock, Truck, MapPin, ArrowRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { money, formatDateTime } from '../lib/format'
import OrderTracker from '../components/OrderTracker'

export default function OrderConfirmation() {
  const { orderNumber } = useParams()
  const location = useLocation()
  const placed = location.state?.placed
  const customer = location.state?.customer
  const [data, setData] = useState(placed ? { order: { ...placed, order_number: orderNumber }, items: location.state?.items || [], events: [] } : null)
  const [loading, setLoading] = useState(!placed)

  useEffect(() => {
    if (placed) {
      try { sessionStorage.setItem(`order-phone-${orderNumber}`, customer?.phone || '') } catch {}
      supabase.rpc('get_order', { p_number: orderNumber, p_phone: customer?.phone || '' }).then(({ data: fresh }) => {
        if (fresh?.found) setData({ order: fresh.order, items: fresh.items, events: fresh.events })
      })
      return
    }
    let alive = true
    const phone = sessionStorage.getItem(`order-phone-${orderNumber}`) || ''
    supabase.rpc('get_order', { p_number: orderNumber, p_phone: phone }).then(({ data: res }) => {
      if (!alive) return
      if (res?.found) setData({ order: res.order, items: res.items, events: res.events })
      setLoading(false)
    })
    return () => { alive = false }
  }, [orderNumber, placed, customer])

  if (loading) return <div className="container-x pt-[140px] pb-24"><p className="text-sm text-ink/50">Loading your order…</p></div>

  if (!data) {
    return (
      <div className="container-x flex min-h-[65vh] flex-col items-center justify-center pt-[110px] text-center">
        <h1 className="font-display text-4xl">Order {orderNumber}</h1>
        <p className="mt-3 max-w-sm text-sm text-ink/55">For privacy we only show an order to the customer. Enter the order number and the phone used to place it.</p>
        <Link to="/track" className="btn-primary mt-6">Track this order</Link>
      </div>
    )
  }

  const order = data.order
  const items = data.items || []
  const eta = order.estimated_minutes || 45
  const etaTime = new Date(new Date(order.created_at).getTime() + eta * 60000)

  return (
    <div className="pt-[120px] pb-24">
      <div className="container-x max-w-4xl">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white"><CheckCircle2 size={26} /></span>
          <h1 className="mt-4 font-display text-4xl">Thank you, {String(order.customer_name || '').split(' ')[0]}</h1>
          <p className="mt-2 text-sm text-ink/60">Your order is with the kitchen. We will keep this page up to date.</p>
          <p className="mt-5 inline-block rounded-full bg-white px-5 py-2 font-display text-xl tracking-[0.1em] text-ink">{order.order_number}</p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[[Clock, 'Estimated arrival', formatDateTime(etaTime)], [Truck, 'Payment', order.payment_method === 'cod' ? 'Cash on delivery' : 'Card'], [MapPin, 'Delivering to', order.address?.area || order.zone || '—']].map(([Icon, label, value]) => (
            <div key={label} className="card flex items-start gap-3 p-4">
              <Icon size={17} className="mt-0.5 shrink-0 text-crimson" />
              <div><p className="text-[10px] uppercase tracking-[0.16em] text-ink/40">{label}</p>
                <p className="mt-1 text-[13px] font-medium text-ink">{value}</p></div>
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="card p-6">
            <h2 className="font-display text-2xl">Your dishes</h2>
            <div className="mt-4 divide-y divide-ink/10">
              {items.map((i) => (
                <div key={i.id || i.lineId} className="flex justify-between gap-3 py-3 text-sm">
                  <span className="text-ink/70">{i.quantity || i.qty} × {i.name}
                    {Array.isArray(i.options) && i.options.length > 0 && (
                      <span className="block text-[11px] text-ink/35">{i.options.map((o) => o.name).join(' · ')}</span>
                    )}
                  </span>
                  <span className="shrink-0 font-medium">{money(i.line_total || i.unitPrice * (i.quantity || i.qty))}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-1.5 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between text-ink/60"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
              {Number(order.discount) > 0 && <div className="flex justify-between text-emerald-700"><span>Discount {order.coupon_code ? `(${order.coupon_code})` : ''}</span><span>−{money(order.discount)}</span></div>}
              <div className="flex justify-between text-ink/60"><span>Delivery</span><span>{Number(order.delivery_fee) === 0 ? 'Free' : money(order.delivery_fee)}</span></div>
              <div className="flex justify-between pt-2 text-base font-medium"><span>Total</span><span>{money(order.total)}</span></div>
            </div>
          </div>
          <div className="card h-fit p-6">
            <h2 className="font-display text-2xl">Progress</h2>
            <div className="mt-5"><OrderTracker status={order.status} events={data.events || []} /></div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/menu" className="btn-outline">Order something else</Link>
          <Link to="/account/orders" className="btn-ghost">See my orders <ArrowRight size={14} /></Link>
        </div>
      </div>
    </div>
  )
}
