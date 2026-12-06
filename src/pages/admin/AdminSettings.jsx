import { useEffect, useState } from 'react'
import { Plus, Trash2, Save } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { clearSettingsCache } from '../../lib/useSettings'
import { useToast } from '../../context/ToastContext'
import { PageLoader } from '../../components/Loader'

export default function AdminSettings() {
  const { success, error } = useToast()
  const [form, setForm] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.from('restaurant_settings').select('*').eq('id', 1).maybeSingle().then(({ data }) => {
      setForm({
        ...data,
        opening_hours: data?.opening_hours || [],
        delivery_zones: data?.delivery_zones || [],
      })
      setLoading(false)
    })
  }, [])

  function set(key, value) { setForm((f) => ({ ...f, [key]: value })) }

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    const { id, updated_at, ...rest } = form
    const { error: err } = await supabase.from('restaurant_settings').update({ ...rest, updated_at: new Date().toISOString() }).eq('id', 1)
    setBusy(false)
    if (err) { error(err.message); return }
    clearSettingsCache()
    success('Settings saved')
  }

  if (loading || !form) return <PageLoader label="Loading settings" />

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="font-display text-3xl">Restaurant settings</h1>
          <p className="mt-1 text-sm text-ink/50">These values show on the storefront and drive delivery fees.</p></div>
        <button disabled={busy} className="btn-primary"><Save size={15} /> {busy ? 'Saving…' : 'Save changes'}</button>
      </div>

      <div className="card p-6">
        <h2 className="font-display text-xl">Identity & contact</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label className="label">Restaurant name</label><input value={form.name || ''} onChange={(e) => set('name', e.target.value)} className="input" /></div>
          <div><label className="label">Tagline</label><input value={form.tagline || ''} onChange={(e) => set('tagline', e.target.value)} className="input" /></div>
          <div><label className="label">Phone</label><input value={form.phone || ''} onChange={(e) => set('phone', e.target.value)} className="input" /></div>
          <div><label className="label">Email</label><input value={form.email || ''} onChange={(e) => set('email', e.target.value)} className="input" /></div>
          <div className="sm:col-span-2"><label className="label">Address</label><input value={form.address || ''} onChange={(e) => set('address', e.target.value)} className="input" /></div>
          <div className="sm:col-span-2"><label className="label">Google Maps search text</label>
            <input value={form.map_query || ''} onChange={(e) => set('map_query', e.target.value)} className="input" placeholder="Road 9, Maadi, Cairo, Egypt" />
            <p className="mt-1 text-[11px] text-ink/40">Used for the map embed on the home and contact pages.</p></div>
          <div className="sm:col-span-2"><label className="label">Logo URL</label><input value={form.logo_url || ''} onChange={(e) => set('logo_url', e.target.value)} className="input" /></div>
          <div><label className="label">WhatsApp number</label><input value={form.whatsapp || ''} onChange={(e) => set('whatsapp', e.target.value)} className="input" /></div>
          <div><label className="label">Announcement bar</label><input value={form.announcement || ''} onChange={(e) => set('announcement', e.target.value)} className="input" /></div>
          <div><label className="label">Instagram</label><input value={form.instagram || ''} onChange={(e) => set('instagram', e.target.value)} className="input" /></div>
          <div><label className="label">Facebook</label><input value={form.facebook || ''} onChange={(e) => set('facebook', e.target.value)} className="input" /></div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-display text-xl">Opening hours</h2>
        <div className="mt-4 space-y-2">
          {form.opening_hours.map((h, i) => (
            <div key={i} className="flex gap-2">
              <input value={h.day} onChange={(e) => { const next = [...form.opening_hours]; next[i] = { ...h, day: e.target.value }; set('opening_hours', next) }} className="input" placeholder="Saturday – Thursday" />
              <input value={h.hours} onChange={(e) => { const next = [...form.opening_hours]; next[i] = { ...h, hours: e.target.value }; set('opening_hours', next) }} className="input" placeholder="12:00 PM – 12:00 AM" />
              <button type="button" onClick={() => set('opening_hours', form.opening_hours.filter((_, idx) => idx !== i))} className="rounded-lg px-2 text-ink/35 hover:text-crimson" aria-label="Remove"><Trash2 size={15} /></button>
            </div>
          ))}
          <button type="button" onClick={() => set('opening_hours', [...form.opening_hours, { day: '', hours: '' }])} className="btn-ghost text-xs"><Plus size={13} /> Add row</button>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-display text-xl">Delivery & orders</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div><label className="label">Delivery fee (EGP)</label><input type="number" value={form.delivery_fee || 0} onChange={(e) => set('delivery_fee', Number(e.target.value))} className="input" /></div>
          <div><label className="label">Free delivery from</label><input type="number" value={form.free_delivery_threshold || 0} onChange={(e) => set('free_delivery_threshold', Number(e.target.value))} className="input" /></div>
          <div><label className="label">Minimum order</label><input type="number" value={form.min_order || 0} onChange={(e) => set('min_order', Number(e.target.value))} className="input" /></div>
          <div><label className="label">Prep time (min)</label><input type="number" value={form.prep_time || 0} onChange={(e) => set('prep_time', Number(e.target.value))} className="input" /></div>
        </div>

        <h3 className="mt-6 text-[11px] uppercase tracking-[0.16em] text-ink/45">Delivery zones</h3>
        <div className="mt-2 space-y-2">
          {form.delivery_zones.map((z, i) => (
            <div key={i} className="flex gap-2">
              <input value={z.name} onChange={(e) => { const next = [...form.delivery_zones]; next[i] = { ...z, name: e.target.value }; set('delivery_zones', next) }} className="input" placeholder="Maadi" />
              <input type="number" value={z.fee} onChange={(e) => { const next = [...form.delivery_zones]; next[i] = { ...z, fee: Number(e.target.value) }; set('delivery_zones', next) }} className="input w-32" placeholder="25" />
              <button type="button" onClick={() => set('delivery_zones', form.delivery_zones.filter((_, idx) => idx !== i))} className="rounded-lg px-2 text-ink/35 hover:text-crimson" aria-label="Remove"><Trash2 size={15} /></button>
            </div>
          ))}
          <button type="button" onClick={() => set('delivery_zones', [...form.delivery_zones, { name: '', fee: 35 }])} className="btn-ghost text-xs"><Plus size={13} /> Add zone</button>
        </div>

        <div className="mt-6 flex flex-wrap gap-5 border-t border-ink/10 pt-4 text-sm">
          <label className="flex items-center gap-2 text-ink/70"><input type="checkbox" checked={form.payment_cod} onChange={(e) => set('payment_cod', e.target.checked)} className="accent-crimson" /> Cash on delivery</label>
          <label className="flex items-center gap-2 text-ink/70"><input type="checkbox" checked={form.payment_card} onChange={(e) => set('payment_card', e.target.checked)} className="accent-crimson" /> Card online (needs a payment provider)</label>
        </div>
      </div>

      <div className="flex justify-end"><button disabled={busy} className="btn-primary"><Save size={15} /> {busy ? 'Saving…' : 'Save changes'}</button></div>
    </form>
  )
}
