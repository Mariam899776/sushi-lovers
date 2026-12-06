import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money, formatDateTime } from '../../lib/format'
import { STATUS_LABEL, STATUS_TONE, PAYMENT_LABEL } from '../../lib/constants'
import OrderTracker from '../../components/OrderTracker'
import { PageLoader } from '../../components/Loader'

export default function OrderDetail() {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [items, setItems] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    async function load() {
      const { data } = await supabase.from('orders').select('*').eq('id', id).maybeSingle()
      if (!alive) return
      setOrder(data)
      if (data) {
        const [its, evs] = await Promise.all([
          supabase.from('order_items').select('*').eq('order_id', id),
          supabase.from('order_status_events').select('*').eq('order_id', id).order('created_at'),
        ])
        if (!alive) return
        setItems(its.data || [])
        setEvents(evs.data || [])
      }
      setLoading(false)
    }
    load()
    return () => { alive = false }
  }, [id])

  if (loading) return <PageLoader label="Loading order" />
  if (!order) return <p className="text-sm text-ink/50">Order not found.</p>

  return (
    <div className="space-y-6">
      <Link to="/account/orders" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-ink/45 hover:text-crimson"><ArrowLeft size={13} /> All orders</Link>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl">{order.order_number}</h2>
            <p className="mt-1 text-xs text-ink/45">{formatDateTime(order.created_at)}</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.14em] ${STATUS_TONE[order.status]}`}>{STATUS_LABEL[order.status]}</span>
        </div>

        <div className="mt-6 grid gap-8 sm:grid-cols-2">
          <div>
            <p className="label">Dishes</p>
            <div className="divide-y divide-ink/10">
              {items.map((i) => (
                <div key={i.id} className="flex justify-between gap-3 py-2.5 text-sm">
                  <span className="text-ink/70">{i.quantity} × {i.name}
                    {Array.isArray(i.options) && i.options.length > 0 && <span className="block text-[11px] text-ink/35">{i.options.map((o) => o.name).join(' · ')}</span>}
                  </span>
                  <span className="shrink-0">{money(i.line_total)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 space-y-1 border-t border-ink/10 pt-3 text-sm">
              <div className="flex justify-between text-ink/55"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
              {Number(order.discount) > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>−{money(order.discount)}</span></div>}
              <div className="flex justify-between text-ink/55"><span>Delivery</span><span>{Number(order.delivery_fee) === 0 ? 'Free' : money(order.delivery_fee)}</span></div>
              <div className="flex justify-between font-medium"><span>Total</span><span>{money(order.total)}</span></div>
              <p className="pt-1 text-[11px] text-ink/40">{PAYMENT_LABEL[order.payment_method]} · {order.payment_status}</p>
            </div>
          </div>
          <div>
            <p className="label">Tracking</p>
            <OrderTracker status={order.status} events={events} />
          </div>
        </div>
      </div>
    </div>
  )
}
