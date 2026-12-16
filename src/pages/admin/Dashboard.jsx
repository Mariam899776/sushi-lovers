import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, ShoppingBag, Users, UtensilsCrossed, Clock, Truck } from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'
import { supabase } from '../../lib/supabase'
import { money, timeAgo } from '../../lib/format'
import { STATUS_LABEL, STATUS_TONE } from '../../lib/constants'
import { PageLoader } from '../../components/Loader'
import { toCents, fromCents } from '../../lib/money'

export default function Dashboard() {
  const [orders, setOrders] = useState([])
  const [items, setItems] = useState([])
  const [customers, setCustomers] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    async function load() {
      const [o, m, c] = await Promise.all([
        supabase.from('orders').select('id, order_number, customer_name, total, status, payment_method, created_at, order_items(name, quantity)').order('created_at', { ascending: false }).limit(300),
        supabase.from('menu_items').select('id, name, price, image_url, is_available'),
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
      ])
      if (!alive) return
      setOrders(o.data || [])
      setItems(m.data || [])
      setCustomers(c.count || 0)
      setLoading(false)
    }
    load()
    return () => { alive = false }
  }, [])

  const stats = useMemo(() => {
    const paid = orders.filter((o) => o.status !== 'cancelled')
    const today = new Date(); today.setHours(0, 0, 0, 0)
    const revenueToday = fromCents(paid.filter((o) => new Date(o.created_at) >= today).reduce((s, o) => s + toCents(o.total), 0))
    const revenue7 = fromCents(paid.filter((o) => Date.now() - new Date(o.created_at) < 7 * 864e5).reduce((s, o) => s + toCents(o.total), 0))
    const revenueAll = fromCents(paid.reduce((s, o) => s + toCents(o.total), 0))
    const pending = orders.filter((o) => ['received', 'confirmed', 'preparing'].includes(o.status)).length
    const active = orders.filter((o) => o.status === 'out_for_delivery').length
    return { revenueToday, revenue7, revenueAll, pending, active, totalOrders: orders.length }
  }, [orders])

  const chart = useMemo(() => {
    const days = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i)
      const next = new Date(d); next.setDate(next.getDate() + 1)
      const dayOrders = orders.filter((o) => { const t = new Date(o.created_at); return t >= d && t < next && o.status !== 'cancelled' })
      days.push({
        day: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
        revenue: fromCents(dayOrders.reduce((s, o) => s + toCents(o.total), 0)),
        orders: dayOrders.length,
      })
    }
    return days
  }, [orders])

  const popular = useMemo(() => {
    const map = {}
    orders.forEach((o) => (o.order_items || []).forEach((i) => {
      map[i.name] = (map[i.name] || 0) + i.quantity
    }))
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [orders])

  if (loading) return <PageLoader label="Loading dashboard" />

  const cards = [
    { label: 'Revenue today', value: money(stats.revenueToday), icon: TrendingUp, hint: `${money(stats.revenue7)} in 7 days` },
    { label: 'Total orders', value: stats.totalOrders, icon: ShoppingBag, hint: `${stats.pending} pending` },
    { label: 'Customers', value: customers, icon: Users, hint: 'registered accounts' },
    { label: 'Menu items', value: items.length, icon: UtensilsCrossed, hint: `${items.filter((i) => !i.is_available).length} unavailable` },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Overview</h1>
          <p className="mt-1 text-sm text-ink/50">Live figures from the last {orders.length} orders.</p>
        </div>
        <Link to="/admin/orders" className="btn-dark">Manage orders</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, hint }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.18em] text-ink/40">{label}</p>
              <Icon size={16} className="text-crimson/60" />
            </div>
            <p className="mt-2 font-display text-3xl">{value}</p>
            <p className="mt-1 text-[11px] text-ink/40">{hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl">Revenue · last 14 days</h2>
            <span className="text-[11px] text-ink/40">{money(stats.revenueAll)} all time</span>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#B3122B" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#B3122B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#0B0B0C12" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#0B0B0C66' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#0B0B0C66' }} axisLine={false} tickLine={false} width={44} />
                <Tooltip formatter={(v) => money(v)} contentStyle={{ borderRadius: 12, border: '1px solid #0B0B0C15', fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#B3122B" strokeWidth={2} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-display text-xl">Popular dishes</h2>
          <div className="mt-4 space-y-3">
            {popular.length === 0 && <p className="text-sm text-ink/45">No sales recorded yet.</p>}
            {popular.map(([name, qty], i) => (
              <div key={name} className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink/5 text-[11px] text-ink/50">{i + 1}</span>
                <span className="flex-1 truncate text-sm text-ink/70">{name}</span>
                <span className="text-xs text-ink/40">{qty} sold</span>
              </div>
            ))}
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-ink/10 pt-4">
            <div className="flex items-center gap-2 text-xs text-ink/55"><Clock size={14} className="text-amber-500" /> {stats.pending} in the kitchen</div>
            <div className="flex items-center gap-2 text-xs text-ink/55"><Truck size={14} className="text-crimson" /> {stats.active} out for delivery</div>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-5">
          <h2 className="font-display text-xl">Recent orders</h2>
          <Link to="/admin/orders" className="text-xs uppercase tracking-[0.16em] text-ink/45 hover:text-crimson">All orders</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-ink/[0.03] text-left text-[10px] uppercase tracking-[0.16em] text-ink/45">
              <tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Placed</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {orders.slice(0, 8).map((o) => (
                <tr key={o.id} className="hover:bg-ink/[0.02]">
                  <td className="px-5 py-3"><Link to={`/admin/orders/${o.id}`} className="font-medium text-ink hover:text-crimson">{o.order_number}</Link></td>
                  <td className="px-5 py-3 text-ink/60">{o.customer_name}</td>
                  <td className="px-5 py-3">{money(o.total)}</td>
                  <td className="px-5 py-3"><span className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] ${STATUS_TONE[o.status]}`}>{STATUS_LABEL[o.status]}</span></td>
                  <td className="px-5 py-3 text-xs text-ink/40">{timeAgo(o.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
