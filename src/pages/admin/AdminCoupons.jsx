import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money, formatDate } from '../../lib/format'
import { useToast } from '../../context/ToastContext'
import { PageLoader } from '../../components/Loader'

const blank = { code: '', description: '', type: 'percent', value: 10, min_order: 0, max_discount: '', expires_at: '', usage_limit: '', is_active: true }

export default function AdminCoupons() {
  const { success, error } = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(blank)

  async function load() {
    const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false })
    setRows(data || []); setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    const { error: err } = await supabase.from('coupons').insert({
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
      type: form.type,
      value: Number(form.value),
      min_order: Number(form.min_order || 0),
      max_discount: form.max_discount ? Number(form.max_discount) : null,
      expires_at: form.expires_at ? new Date(form.expires_at).toISOString() : null,
      usage_limit: form.usage_limit ? Number(form.usage_limit) : null,
      is_active: form.is_active,
    })
    if (err) { error(err.message); return }
    setForm(blank); success('Discount code created'); load()
  }

  async function toggle(row) {
    await supabase.from('coupons').update({ is_active: !row.is_active }).eq('id', row.id)
    load()
  }

  async function remove(row) {
    if (!window.confirm(`Delete the code ${row.code}?`)) return
    await supabase.from('coupons').delete().eq('id', row.id)
    load()
  }

  if (loading) return <PageLoader label="Loading offers" />

  return (
    <div className="space-y-5">
      <div><h1 className="font-display text-3xl">Offers & discount codes</h1>
        <p className="mt-1 text-sm text-ink/50">Codes are validated on the server at checkout.</p></div>

      <form onSubmit={add} className="card grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div><label className="label">Code</label><input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input" placeholder="WELCOME10" /></div>
        <div><label className="label">Type</label>
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input">
            <option value="percent">Percentage</option><option value="fixed">Fixed amount</option>
          </select></div>
        <div><label className="label">Value</label><input required type="number" min="1" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} className="input" /></div>
        <div><label className="label">Min order (EGP)</label><input type="number" min="0" value={form.min_order} onChange={(e) => setForm({ ...form, min_order: e.target.value })} className="input" /></div>
        <div><label className="label">Max discount (EGP)</label><input type="number" min="0" value={form.max_discount} onChange={(e) => setForm({ ...form, max_discount: e.target.value })} className="input" placeholder="optional" /></div>
        <div><label className="label">Expires</label><input type="date" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} className="input" /></div>
        <div><label className="label">Usage limit</label><input type="number" min="1" value={form.usage_limit} onChange={(e) => setForm({ ...form, usage_limit: e.target.value })} className="input" placeholder="optional" /></div>
        <div className="flex items-end"><button className="btn-primary w-full"><Plus size={15} /> Create code</button></div>
        <div className="sm:col-span-2 lg:col-span-4"><label className="label">Description</label>
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" placeholder="Shown to staff only" /></div>
      </form>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-ink/[0.03] text-left text-[10px] uppercase tracking-[0.16em] text-ink/45">
              <tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Discount</th><th className="px-4 py-3">Min order</th><th className="px-4 py-3">Used</th><th className="px-4 py-3">Expires</th><th className="px-4 py-3">Status</th><th /></tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium">{r.code}</td>
                  <td className="px-4 py-3">{r.type === 'percent' ? `${r.value}%` : money(r.value)}</td>
                  <td className="px-4 py-3 text-ink/55">{money(r.min_order)}</td>
                  <td className="px-4 py-3 text-ink/55">{r.used_count}{r.usage_limit ? ` / ${r.usage_limit}` : ''}</td>
                  <td className="px-4 py-3 text-xs text-ink/45">{r.expires_at ? formatDate(r.expires_at) : '—'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggle(r)} className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] ${r.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-ink/10 text-ink/50'}`}>
                      {r.is_active ? 'Active' : 'Off'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right"><button onClick={() => remove(r)} className="rounded-lg p-1.5 text-ink/40 hover:text-crimson" aria-label="Delete"><Trash2 size={14} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
