import { useEffect, useMemo, useState } from 'react'
import { BarChart, Bar, LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { supabase } from '../../lib/supabase'
import { money } from '../../lib/format'
import { PageLoader } from '../../components/Loader'
import { toCents, fromCents } from '../../lib/money'

const RANGES = [
  { key: 'daily', label: 'Last 14 days' },
  { key: 'weekly', label: 'Last 8 weeks' },
  { key: 'monthly', label: 'Last 6 months' },
]

export default function AdminAnalytics() {
  const [orders, setOrders] = useState([])
  const [profiles, setProfiles] = useState([])
  const [range, setRange] = useState('daily')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      supabase.from('orders').select('id, total, status, created_at, user_id, order_items(name, quantity)').order('created_at', { ascending: false }).limit(1000),
      supabase.from('profiles').select('id, created_at'),
    ]).then(([o, p]) => { setOrders(o.data || []); setProfiles(p.data || []); setLoading(false) })
  }, [])

  const buckets = useMemo(() => {
    const paid = orders.filter((o) => o.status !== 'cancelled')
    const out = []
    if (range === 'daily') {
      for (let i = 13; i >= 0; i--) {
        const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i)
        const n = new Date(d); n.setDate(n.getDate() + 1)
        const set = paid.filter((o) => { const t = new Date(o.created_at); return t >= d && t < n })
        out.push({ label: d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }), revenue: fromCents(set.reduce((s, o) => s + toCents(o.total), 0)), orders: set.length })
      }
    } else if (range === 'weekly') {
      for (let i = 7; i >= 0; i--) {
        const end = new Date(); end.setHours(23, 59, 59, 999); end.setDate(end.getDate() - i * 7)
        const start = new Date(end); start.setDate(start.getDate() - 6); start.setHours(0, 0, 0, 0)
        const set = paid.filter((o) => { const t = new Date(o.created_at); return t >= start && t <= end })
        out.push({ label: `${start.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}`, revenue: fromCents(set.reduce((s, o) => s + toCents(o.total), 0)), orders: set.length })
      }
    } else {
      for (let i = 5; i >= 0; i--) {
        const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0); start.setMonth(start.getMonth() - i)
        const end = new Date(start); end.setMonth(end.getMonth() + 1)
        const set = paid.filter((o) => { const t = new Date(o.created_at); return t >= start && t < end })
        out.push({ label: start.toLocaleDateString('en-GB', { month: 'short' }), revenue: fromCents(set.reduce((s, o) => s + toCents(o.total), 0)), orders: set.length })
      }
    }
    return out
  }, [orders, range])

  const popular = useMemo(() => {
    const map = {}
    orders.filter((o) => o.status !== 'cancelled').forEach((o) => (o.order_items || []).forEach((i) => { map[i.name] = (map[i.name] || 0) + i.quantity }))
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 8)
  }, [orders])

  const totals = useMemo(() => {
    const paid = orders.filter((o) => o.status !== 'cancelled')
    const revenue = fromCents(paid.reduce((s, o) => s + toCents(o.total), 0))
    const avg = paid.length ? revenue / paid.length : 0
    const repeat = profiles.filter((p) => paid.filter((o) => o.user_id === p.id).length > 1).length
    return { revenue, avg, count: paid.length, repeat }
  }, [orders, profiles])

  if (loading) return <PageLoader label="Crunching numbers" />

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="font-display text-3xl">Analytics</h1>
          <p className="mt-1 text-sm text-ink/50">Revenue, order trends and the dishes doing the work.</p></div>
        <div className="flex gap-1 rounded-full border border-ink/10 bg-white p-1">
          {RANGES.map((r) => (
            <button key={r.key} onClick={() => setRange(r.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs transition ${range === r.key ? 'bg-ink text-washi' : 'text-ink/55 hover:text-ink'}`}>{r.label}</button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[['Revenue', money(totals.revenue)], ['Orders', totals.count], ['Average order', money(totals.avg)], ['Repeat customers', totals.repeat]].map(([label, value]) => (
          <div key={label} className="card p-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-ink/40">{label}</p>
            <p className="mt-2 font-display text-3xl">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-display text-xl">Revenue</h2>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={buckets}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0B0B0C12" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#0B0B0C66' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#0B0B0C66' }} axisLine={false} tickLine={false} width={46} />
                <Tooltip formatter={(v) => money(v)} contentStyle={{ borderRadius: 12, border: '1px solid #0B0B0C15', fontSize: 12 }} />
                <Bar dataKey="revenue" fill="#B3122B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5">
          <h2 className="font-display text-xl">Orders</h2>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={buckets}>
                <CartesianGrid strokeDasharray="3 3" stroke="#0B0B0C12" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#0B0B0C66' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#0B0B0C66' }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #0B0B0C15', fontSize: 12 }} />
                <Line type="monotone" dataKey="orders" stroke="#0B0B0C" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card p-5">
        <h2 className="font-display text-xl">Most popular dishes</h2>
        <div className="mt-4 space-y-2">
          {popular.map(([name, qty]) => {
            const max = popular[0][1]
            return (
              <div key={name} className="flex items-center gap-3">
                <span className="w-40 shrink-0 truncate text-sm text-ink/70">{name}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/5">
                  <div className="h-full rounded-full bg-crimson" style={{ width: `${(qty / max) * 100}%` }} />
                </div>
                <span className="w-16 text-right text-xs text-ink/45">{qty} sold</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
