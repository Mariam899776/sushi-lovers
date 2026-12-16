import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money, formatDate } from '../../lib/format'
import { PageLoader } from '../../components/Loader'
import { toCents, fromCents } from '../../lib/money'

export default function AdminCustomers() {
  const [profiles, setProfiles] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')

  useEffect(() => {
    Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('orders').select('id, user_id, customer_name, phone, email, total, created_at'),
    ]).then(([p, o]) => { setProfiles(p.data || []); setOrders(o.data || []); setLoading(false) })
  }, [])

  const rows = useMemo(() => profiles.map((p) => {
    const mine = orders.filter((o) => o.user_id === p.id)
    return { ...p, orders: mine.length, spent: fromCents(mine.reduce((s, o) => s + toCents(o.total), 0)), last: mine[0]?.created_at }
  }).filter((r) => `${r.full_name} ${r.email} ${r.phone}`.toLowerCase().includes(query.toLowerCase())), [profiles, orders, query])

  const guests = useMemo(() => {
    const map = {}
    orders.filter((o) => !o.user_id).forEach((o) => {
      const key = o.phone || o.customer_name
      map[key] = map[key] || { name: o.customer_name, phone: o.phone, orders: 0, spentCents: 0 }
      map[key].orders += 1
      map[key].spentCents += toCents(o.total)
    })
    return Object.values(map).map(({ spentCents, ...rest }) => ({ ...rest, spent: fromCents(spentCents) }))
  }, [orders])

  if (loading) return <PageLoader label="Loading customers" />

  return (
    <div className="space-y-5">
      <div><h1 className="font-display text-3xl">Customers</h1>
        <p className="mt-1 text-sm text-ink/50">{profiles.length} registered accounts · {guests.length} guest phone numbers</p></div>

      <div className="relative max-w-md">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email or phone" className="input pl-9" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="bg-ink/[0.03] text-left text-[10px] uppercase tracking-[0.16em] text-ink/45">
              <tr><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Orders</th><th className="px-4 py-3">Spent</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Role</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3"><p className="font-medium">{r.full_name || '—'}</p><p className="text-[11px] text-ink/40">{r.email}</p></td>
                  <td className="px-4 py-3 text-ink/55">{r.phone || '—'}</td>
                  <td className="px-4 py-3">{r.orders}</td>
                  <td className="px-4 py-3">{money(r.spent)}</td>
                  <td className="px-4 py-3 text-xs text-ink/45">{formatDate(r.created_at)}</td>
                  <td className="px-4 py-3">{r.is_admin ? <span className="rounded-full bg-crimson/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.1em] text-crimson">Admin</span> : <span className="text-[11px] text-ink/40">Customer</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl">Guest orders</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {guests.slice(0, 9).map((g) => (
            <div key={g.phone || g.name} className="card p-4">
              <p className="text-sm font-medium">{g.name}</p>
              <p className="text-[11px] text-ink/45">{g.phone}</p>
              <p className="mt-2 text-xs text-ink/55">{g.orders} orders · {money(g.spent)}</p>
            </div>
          ))}
          {guests.length === 0 && <p className="text-sm text-ink/45">No guest orders yet.</p>}
        </div>
      </div>
    </div>
  )
}
