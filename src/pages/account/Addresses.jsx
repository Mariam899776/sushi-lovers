import { useEffect, useState } from 'react'
import { Plus, Trash2, Star, MapPin } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import EmptyState from '../../components/EmptyState'

const empty = { label: 'Home', full_name: '', phone: '', street: '', building: '', area: '', city: 'Cairo', notes: '' }

export default function Addresses() {
  const { user } = useAuth()
  const { success, error } = useToast()
  const [list, setList] = useState([])
  const [form, setForm] = useState(empty)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  async function load() {
    const { data } = await supabase.from('addresses').select('*').eq('user_id', user.id).order('is_default', { ascending: false })
    setList(data || [])
  }
  useEffect(() => { if (user) load() }, [user])

  async function add(e) {
    e.preventDefault()
    setBusy(true)
    const { error: err } = await supabase.from('addresses').insert({ ...form, user_id: user.id, is_default: list.length === 0 })
    setBusy(false)
    if (err) { error('Could not save the address.'); return }
    setForm(empty); setOpen(false); success('Address saved'); load()
  }

  async function remove(id) {
    await supabase.from('addresses').delete().eq('id', id).eq('user_id', user.id)
    load()
  }

  async function makeDefault(id) {
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id)
    await supabase.from('addresses').update({ is_default: true }).eq('id', id)
    load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl">Saved addresses</h2>
        <button onClick={() => setOpen((v) => !v)} className="btn-outline"><Plus size={15} /> Add address</button>
      </div>

      {open && (
        <form onSubmit={add} className="card grid gap-4 p-6 sm:grid-cols-2">
          <div><label className="label">Label</label><input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="input" /></div>
          <div><label className="label">Recipient</label><input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input" /></div>
          <div><label className="label">Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" /></div>
          <div><label className="label">Area</label><input value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="input" /></div>
          <div className="sm:col-span-2"><label className="label">Street</label><input value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className="input" /></div>
          <div><label className="label">Building</label><input value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} className="input" /></div>
          <div><label className="label">Notes</label><input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input" /></div>
          <div className="sm:col-span-2 flex gap-2">
            <button disabled={busy} className="btn-primary">Save address</button>
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
          </div>
        </form>
      )}

      {list.length === 0 ? (
        <EmptyState icon={MapPin} title="No addresses yet" message="Save one here and checkout gets one click shorter." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((a) => (
            <div key={a.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="flex items-center gap-2 text-sm font-medium">{a.label} {a.is_default && <span className="rounded-full bg-crimson/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-crimson">Default</span>}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink/55">{a.street}{a.building ? `, ${a.building}` : ''}<br />{a.area}, {a.city}</p>
                  {a.phone && <p className="mt-1 text-xs text-ink/45">{a.phone}</p>}
                </div>
                <div className="flex gap-1">
                  {!a.is_default && <button onClick={() => makeDefault(a.id)} className="rounded-lg p-1.5 text-ink/30 hover:text-crimson" aria-label="Make default"><Star size={15} /></button>}
                  <button onClick={() => remove(a.id)} className="rounded-lg p-1.5 text-ink/30 hover:text-crimson" aria-label="Delete"><Trash2 size={15} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
