import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money, formatDateTime } from '../../lib/format'
import { ORDER_STATUSES, STATUS_LABEL, STATUS_TONE } from '../../lib/constants'
import { PageLoader } from '../../components/Loader'

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')

  useEffect(() => {
    supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200)
      .then(({ data }) => { setOrders(data || []); setLoading(false) })
  }, [])

  const filtered = useMemo(() => orders.filter((o) => {
    const matchStatus = status === 'all' || o.status === status
    const q = query.trim().toLowerCase()
    const matchQuery = !q || `${o.order_number} ${o.customer_name} ${o.phone}`.toLowerCase().includes(q)
    return matchStatus && matchQuery
  }), [orders, status, query])

  if (loading) return <PageLoader label="Loading orders" />

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-3xl">Orders</h1>
        <p className="mt-1 text-sm text-ink/50">{orders.length} orders · {orders.filter((o) => o.status === 'received').length} awaiting acceptance</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search order number, name or phone"
            className="input pl-9" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input sm:w-56">
          <option value="all">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-ink/[0.03] text-left text-[10px] uppercase tracking-[0.16em] text-ink/45">
              <tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Payment</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Placed</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-ink/[0.02]">
                  <td className="px-5 py-3"><Link to={`/admin/orders/${o.id}`} className="font-medium hover:text-crimson">{o.order_number}</Link></td>
                  <td className="px-5 py-3"><p className="text-ink/75">{o.customer_name}</p><p className="text-[11px] text-ink/40">{o.phone}</p></td>
                  <td className="px-5 py-3 text-xs text-ink/55">{o.payment_method === 'cod' ? 'Cash on delivery' : 'Card'}</td>
                  <td className="px-5 py-3">{money(o.total)}</td>
                  <td className="px-5 py-3"><span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] ${STATUS_TONE[o.status]}`}>{STATUS_LABEL[o.status]}</span></td>
                  <td className="px-5 py-3 text-xs text-ink/40">{formatDateTime(o.created_at)}</td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-ink/40">No orders match that filter.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
