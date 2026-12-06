import { useEffect, useState } from 'react'
import { Plus, Trash2, ArrowUp, ArrowDown, Check, X, Pencil } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { slugify } from '../../lib/format'
import { useToast } from '../../context/ToastContext'
import { PageLoader } from '../../components/Loader'

export default function AdminCategories() {
  const { success, error } = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', description: '', image_url: '' })
  const [editing, setEditing] = useState(null)
  const [editValue, setEditValue] = useState('')

  async function load() {
    const [c, m] = await Promise.all([
      supabase.from('categories').select('*').order('position'),
      supabase.from('menu_items').select('id, category_id'),
    ])
    const counts = {}
    ;(m.data || []).forEach((i) => { counts[i.category_id] = (counts[i.category_id] || 0) + 1 })
    setRows((c.data || []).map((r) => ({ ...r, count: counts[r.id] || 0 })))
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    if (!form.name.trim()) return
    const { error: err } = await supabase.from('categories').insert({
      name: form.name.trim(), slug: slugify(form.name), description: form.description.trim(),
      image_url: form.image_url.trim() || null, position: rows.length + 1,
    })
    if (err) { error(err.message); return }
    setForm({ name: '', description: '', image_url: '' })
    success('Category added')
    load()
  }

  async function rename(row) {
    if (!editValue.trim()) { setEditing(null); return }
    const { error: err } = await supabase.from('categories').update({ name: editValue.trim(), slug: slugify(editValue) }).eq('id', row.id)
    if (err) { error(err.message); return }
    setEditing(null); success('Category renamed'); load()
  }

  async function move(row, dir) {
    const index = rows.findIndex((r) => r.id === row.id)
    const swap = rows[index + dir]
    if (!swap) return
    await supabase.from('categories').update({ position: swap.position }).eq('id', row.id)
    await supabase.from('categories').update({ position: row.position }).eq('id', swap.id)
    load()
  }

  async function remove(row) {
    if (row.count > 0) { error(`Move the ${row.count} dishes in "${row.name}" first.`); return }
    if (!window.confirm(`Delete the category "${row.name}"?`)) return
    const { error: err } = await supabase.from('categories').delete().eq('id', row.id)
    if (err) { error(err.message); return }
    success('Category deleted'); load()
  }

  if (loading) return <PageLoader label="Loading categories" />

  return (
    <div className="space-y-5">
      <div><h1 className="font-display text-3xl">Categories</h1>
        <p className="mt-1 text-sm text-ink/50">Order here is the order on the menu page.</p></div>

      <form onSubmit={add} className="card grid gap-3 p-5 sm:grid-cols-[1fr_1.4fr_1fr_auto]">
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Category name" className="input" />
        <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description" className="input" />
        <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="Image URL (optional)" className="input" />
        <button className="btn-primary"><Plus size={15} /> Add</button>
      </form>

      <div className="card divide-y divide-ink/5">
        {rows.map((row) => (
          <div key={row.id} className="flex flex-wrap items-center gap-3 p-4">
            {row.image_url && <img src={row.image_url} alt="" className="h-11 w-11 rounded-lg object-cover" />}
            <div className="min-w-0 flex-1">
              {editing === row.id ? (
                <div className="flex items-center gap-2">
                  <input value={editValue} onChange={(e) => setEditValue(e.target.value)} className="input py-1.5" />
                  <button onClick={() => rename(row)} className="rounded-lg bg-emerald-600 p-1.5 text-white" aria-label="Save"><Check size={14} /></button>
                  <button onClick={() => setEditing(null)} className="rounded-lg bg-ink/10 p-1.5" aria-label="Cancel"><X size={14} /></button>
                </div>
              ) : (
                <>
                  <p className="font-medium text-ink">{row.name}</p>
                  <p className="text-[11px] text-ink/40">/{row.slug} · {row.count} dishes</p>
                </>
              )}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => { setEditing(row.id); setEditValue(row.name) }} className="rounded-lg p-1.5 text-ink/40 hover:bg-ink/5" aria-label="Rename"><Pencil size={14} /></button>
              <button onClick={() => move(row, -1)} className="rounded-lg p-1.5 text-ink/40 hover:bg-ink/5" aria-label="Move up"><ArrowUp size={14} /></button>
              <button onClick={() => move(row, 1)} className="rounded-lg p-1.5 text-ink/40 hover:bg-ink/5" aria-label="Move down"><ArrowDown size={14} /></button>
              <button onClick={() => remove(row)} className="rounded-lg p-1.5 text-ink/40 hover:bg-crimson/5 hover:text-crimson" aria-label="Delete"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
