import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Search, Upload } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { money } from '../../lib/format'
import { slugify } from '../../lib/format'
import { useToast } from '../../context/ToastContext'
import Modal from '../../components/Modal'
import { PageLoader } from '../../components/Loader'

const blank = {
  name: '', category_id: '', price: '', description: '', image_url: '', ingredients: '', allergens: '',
  calories: '', spice_level: 0, is_featured: false, is_popular: false, is_new: false, is_available: true, prep_time: 15,
}

export default function AdminMenu() {
  const { success, error } = useToast()
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(blank)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)

  async function load() {
    const [m, c] = await Promise.all([
      supabase.from('menu_items').select('*, categories(name)').order('position'),
      supabase.from('categories').select('*').order('position'),
    ])
    setItems(m.data || [])
    setCategories(c.data || [])
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  function startNew() {
    setEditing(null)
    setForm({ ...blank, category_id: categories[0]?.id || '' })
    setOpen(true)
  }

  function startEdit(item) {
    setEditing(item)
    setForm({
      name: item.name, category_id: item.category_id || '', price: item.price, description: item.description || '',
      image_url: item.image_url || '', ingredients: (item.ingredients || []).join(', '), allergens: (item.allergens || []).join(', '),
      calories: item.calories || '', spice_level: item.spice_level || 0, is_featured: item.is_featured, is_popular: item.is_popular,
      is_new: item.is_new, is_available: item.is_available, prep_time: item.prep_time || 15,
    })
    setOpen(true)
  }

  async function upload(file) {
    if (!file) return
    setUploading(true)
    const path = `${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/, ''))}.${file.name.split('.').pop()}`
    const { error: err } = await supabase.storage.from('menu-images').upload(path, file, { upsert: true })
    if (err) { setUploading(false); error('Upload failed: ' + err.message); return }
    const { data } = supabase.storage.from('menu-images').getPublicUrl(path)
    setForm((f) => ({ ...f, image_url: data.publicUrl }))
    setUploading(false)
    success('Photo uploaded')
  }

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    const payload = {
      name: form.name.trim(),
      slug: editing ? editing.slug : `${slugify(form.name)}-${Math.random().toString(36).slice(2, 5)}`,
      category_id: form.category_id || null,
      price: Number(form.price || 0),
      description: form.description.trim(),
      image_url: form.image_url.trim(),
      ingredients: form.ingredients.split(',').map((s) => s.trim()).filter(Boolean),
      allergens: form.allergens.split(',').map((s) => s.trim()).filter(Boolean),
      calories: form.calories ? Number(form.calories) : null,
      spice_level: Number(form.spice_level),
      is_featured: form.is_featured,
      is_popular: form.is_popular,
      is_new: form.is_new,
      is_available: form.is_available,
      prep_time: Number(form.prep_time || 15),
    }
    const { error: err } = editing
      ? await supabase.from('menu_items').update(payload).eq('id', editing.id)
      : await supabase.from('menu_items').insert(payload)
    setBusy(false)
    if (err) { error(err.message); return }
    success(editing ? 'Dish updated' : 'Dish added')
    setOpen(false)
    load()
  }

  async function remove(item) {
    if (!window.confirm(`Delete ${item.name}? This cannot be undone.`)) return
    const { error: err } = await supabase.from('menu_items').delete().eq('id', item.id)
    if (err) { error('Could not delete: ' + err.message); return }
    success('Dish deleted')
    load()
  }

  async function toggleAvailable(item) {
    await supabase.from('menu_items').update({ is_available: !item.is_available }).eq('id', item.id)
    load()
  }

  if (loading) return <PageLoader label="Loading menu" />
  const filtered = items.filter((i) => `${i.name} ${i.categories?.name || ''}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="font-display text-3xl">Menu</h1>
          <p className="mt-1 text-sm text-ink/50">{items.length} dishes · {items.filter((i) => !i.is_available).length} unavailable</p></div>
        <button onClick={startNew} className="btn-primary"><Plus size={15} /> Add dish</button>
      </div>

      <div className="relative max-w-md">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search dishes" className="input pl-9" />
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-ink/[0.03] text-left text-[10px] uppercase tracking-[0.16em] text-ink/45">
              <tr><th className="px-4 py-3">Dish</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Badges</th><th className="px-4 py-3">Available</th><th className="px-4 py-3" /></tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-ink/[0.02]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={item.image_url} alt="" className="h-10 w-10 rounded-lg object-cover" />
                      <div><p className="font-medium text-ink">{item.name}</p><p className="line-clamp-1 max-w-[260px] text-[11px] text-ink/40">{item.description}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink/55">{item.categories?.name || '—'}</td>
                  <td className="px-4 py-3">{money(item.price)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {item.is_featured && <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[9px] uppercase tracking-[0.1em] text-gold">Featured</span>}
                      {item.is_popular && <span className="rounded-full bg-crimson/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.1em] text-crimson">Popular</span>}
                      {item.is_new && <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[9px] uppercase tracking-[0.1em] text-ink/60">New</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleAvailable(item)}
                      className={`rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.1em] ${item.is_available ? 'bg-emerald-100 text-emerald-800' : 'bg-ink/10 text-ink/50'}`}>
                      {item.is_available ? 'Live' : 'Off'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => startEdit(item)} className="rounded-lg p-1.5 text-ink/40 hover:bg-ink/5 hover:text-ink" aria-label="Edit"><Pencil size={15} /></button>
                      <button onClick={() => remove(item)} className="rounded-lg p-1.5 text-ink/40 hover:bg-crimson/5 hover:text-crimson" aria-label="Delete"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit dish' : 'Add a dish'} width="max-w-2xl">
        <form onSubmit={save} className="grid max-h-[70vh] gap-4 overflow-y-auto pr-1 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" /></div>
          <div><label className="label">Category</label>
            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="input">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></div>
          <div><label className="label">Price (EGP)</label>
            <input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input" /></div>
          <div className="sm:col-span-2"><label className="label">Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input resize-none" /></div>
          <div className="sm:col-span-2"><label className="label">Photo URL</label>
            <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="input" placeholder="https://…" />
            <div className="mt-2 flex items-center gap-2">
              <label className="btn-ghost cursor-pointer border border-ink/15 text-xs">
                <Upload size={13} /> {uploading ? 'Uploading…' : 'Upload photo'}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
              </label>
              {form.image_url && <img src={form.image_url} alt="" className="h-10 w-10 rounded-lg object-cover" />}
            </div>
          </div>
          <div><label className="label">Ingredients (comma separated)</label>
            <input value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} className="input" /></div>
          <div><label className="label">Allergens (comma separated)</label>
            <input value={form.allergens} onChange={(e) => setForm({ ...form, allergens: e.target.value })} className="input" /></div>
          <div><label className="label">Calories</label>
            <input type="number" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} className="input" /></div>
          <div><label className="label">Spice level (0–3)</label>
            <input type="number" min="0" max="3" value={form.spice_level} onChange={(e) => setForm({ ...form, spice_level: e.target.value })} className="input" /></div>
          <div className="sm:col-span-2 flex flex-wrap gap-4 border-t border-ink/10 pt-3 text-sm">
            {[['is_featured', "Chef's pick"], ['is_popular', 'Popular'], ['is_new', 'New'], ['is_available', 'Available']].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 text-ink/65">
                <input type="checkbox" checked={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} className="accent-crimson" /> {label}
              </label>
            ))}
          </div>
          <div className="sm:col-span-2 flex gap-2 pt-2">
            <button disabled={busy} className="btn-primary flex-1">{busy ? 'Saving…' : (editing ? 'Save changes' : 'Add dish')}</button>
            <button type="button" onClick={() => setOpen(false)} className="btn-ghost">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
