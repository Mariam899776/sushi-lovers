import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Printer, Phone, MapPin } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money, formatDateTime } from '../../lib/format'
import { ORDER_STATUSES, ORDER_FLOW, STATUS_LABEL, STATUS_TONE, PAYMENT_LABEL } from '../../lib/constants'
import { useToast } from '../../context/ToastContext'
import OrderTracker from '../../components/OrderTracker'
import { PageLoader } from '../../components/Loader'

export default function AdminOrderDetail() {
  const { id } = useParams()
  const { success, error } = useToast()
  const [order, setOrder] = useState(null)
  const [items, setItems] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  async function load() {
    const { data } = await supabase.from('orders').select('*').eq('id', id).maybeSingle()
    setOrder(data)
    if (data) {
      const [its, evs] = await Promise.all([
        supabase.from('order_items').select('*').eq('order_id', id),
        supabase.from('order_status_events').select('*').eq('order_id', id).order('created_at'),
      ])
      setItems(its.data || [])
      setEvents(evs.data || [])
    }
    setLoading(false)
  }
  useEffect(() => { load() }, [id])

  async function setStatus(next, note) {
    setBusy(true)
    const { error: err } = await supabase.from('orders').update({ status: next, updated_at: new Date().toISOString() }).eq('id', id)
    if (!err) await supabase.from('order_status_events').insert({ order_id: id, status: next, note })
    setBusy(false)
    if (err) { error('Could not update the status.'); return }
    success(`Order marked ${STATUS_LABEL[next]}`)
    load()
  }

  if (loading) return <PageLoader label="Loading order" />
  if (!order) return <p className="text-sm text-ink/50">Order not found.</p>

  const flowIndex = ORDER_FLOW.findIndex((s) => s.key === order.status)
  const nextStep = flowIndex >= 0 && flowIndex < ORDER_FLOW.length - 1 ? ORDER_FLOW[flowIndex + 1] : null

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/admin/orders" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-ink/45 hover:text-crimson"><ArrowLeft size={13} /> Orders</Link>
        <button onClick={() => window.print()} className="btn-ghost"><Printer size={15} /> Print receipt</button>
      </div>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl">{order.order_number}</h1>
            <p className="mt-1 text-xs text-ink/45">{formatDateTime(order.created_at)} · {PAYMENT_LABEL[order.payment_method]} · payment {order.payment_status}</p>
          </div>
          <span className={`rounded-full px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] ${STATUS_TONE[order.status]}`}>{STATUS_LABEL[order.status]}</span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-ink/10 p-4">
            <p className="text-[10px] uppercase tracking-[0.16em] text-ink/40">Customer</p>
            <p className="mt-1 text-sm font-medium">{order.customer_name}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-ink/55"><Phone size={12} /> {order.phone}</p>
            {order.email && <p className="text-xs text-ink/45">{order.email}</p>}
          </div>
          <div className="rounded-xl border border-ink/10 p-4">
            <p className="text-[10px] uppercase tracking-[0.16em] text-ink/40">Delivery</p>
            <p className="mt-1 flex items-start gap-1.5 text-xs text-ink/60"><MapPin size={12} className="mt-0.5" />
              <span>{order.address?.street}{order.address?.building ? `, ${order.address.building}` : ''}<br />{order.address?.area}{order.zone ? ` · ${order.zone}` : ''}</span>
            </p>
            {order.notes && <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1.5 text-[11px] text-amber-800">{order.notes}</p>}
          </div>
          <div className="rounded-xl border border-ink/10 p-4">
            <p className="text-[10px] uppercase tracking-[0.16em] text-ink/40">Totals</p>
            <div className="mt-1 space-y-1 text-xs text-ink/60">
              <p className="flex justify-between"><span>Subtotal</span><span>{money(order.subtotal)}</span></p>
              {Number(order.discount) > 0 && <p className="flex justify-between text-emerald-700"><span>Discount</span><span>−{money(order.discount)}</span></p>}
              <p className="flex justify-between"><span>Delivery</span><span>{money(order.delivery_fee)}</span></p>
              <p className="flex justify-between border-t border-ink/10 pt-1 text-sm font-medium text-ink"><span>Total</span><span>{money(order.total)}</span></p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <p className="label">Dishes</p>
          <div className="divide-y divide-ink/10 rounded-xl border border-ink/10">
            {items.map((i) => (
              <div key={i.id} className="flex justify-between gap-3 px-4 py-3 text-sm">
                <span className="text-ink/75">{i.quantity} × {i.name}
                  {Array.isArray(i.options) && i.options.length > 0 && <span className="block text-[11px] text-ink/35">{i.options.map((o) => o.name).join(' · ')}</span>}
                  {i.instructions && <span className="block text-[11px] italic text-ink/35">“{i.instructions}”</span>}
                </span>
                <span className="shrink-0">{money(i.line_total)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {nextStep && <button onClick={() => setStatus(nextStep.key, `Moved to ${nextStep.label} by staff.`)} disabled={busy} className="btn-primary">
            Mark {nextStep.label}
          </button>}
          <select onChange={(e) => e.target.value && setStatus(e.target.value, 'Status changed by staff.')} value="" className="input w-56">
            <option value="">Change status…</option>
            {ORDER_STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          {order.status !== 'cancelled' && (
            <button onClick={() => setStatus('cancelled', 'Cancelled by staff.')} disabled={busy} className="btn-outline border-crimson/30 text-crimson hover:bg-crimson hover:text-white">
              Cancel order
            </button>
          )}
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-display text-xl">Timeline</h2>
        <div className="mt-4"><OrderTracker status={order.status} events={events} /></div>
      </div>
    </div>
  )
}
