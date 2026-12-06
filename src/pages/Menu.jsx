import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, UtensilsCrossed } from 'lucide-react'
import { supabase } from '../lib/supabase'
import ProductCard from '../components/ProductCard'
import { CardSkeleton } from '../components/Loader'
import EmptyState from '../components/EmptyState'

const SORTS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'name', label: 'A – Z' },
]

export default function Menu() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('recommended')
  const activeCategory = params.get('category') || 'all'

  useEffect(() => {
    let alive = true
    async function load() {
      const [cats, menu] = await Promise.all([
        supabase.from('categories').select('*').eq('is_active', true).order('position'),
        supabase.from('menu_items').select('*').order('position'),
      ])
      if (!alive) return
      setCategories(cats.data || [])
      setItems(menu.data || [])
      setLoading(false)
    }
    load()
    return () => { alive = false }
  }, [])

  const filtered = useMemo(() => {
    let list = items
    if (activeCategory !== 'all') {
      const cat = categories.find((c) => c.slug === activeCategory)
      if (cat) list = list.filter((i) => i.category_id === cat.id)
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase()
      list = list.filter((i) => `${i.name} ${i.description} ${(i.ingredients || []).join(' ')}`.toLowerCase().includes(q))
    }
    const sorted = [...list]
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating)
    if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name))
    return sorted
  }, [items, categories, activeCategory, query, sort])

  function setCategory(slug) {
    const next = new URLSearchParams(params)
    if (slug === 'all') next.delete('category')
    else next.set('category', slug)
    setParams(next, { replace: true })
  }

  return (
    <div>
      <header className="relative overflow-hidden bg-ink pt-[130px] pb-16 text-washi">
        <img src="https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=1800&q=80" alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink to-ink/40" />
        <div className="container-x relative">
          <p className="eyebrow text-crimson-light">Sushi Lovers</p>
          <h1 className="h-serif mt-3 text-washi">The Menu</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-washi/55">
            Every roll is made to order. Prices in Egyptian pounds, delivery across Cairo.
          </p>
        </div>
      </header>

      <div className="sticky top-[70px] z-30 border-b border-ink/10 bg-washi/95 backdrop-blur">
        <div className="container-x flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
            <button onClick={() => setCategory('all')} className={`chip shrink-0 ${activeCategory === 'all' ? 'chip-active' : ''}`}>All dishes</button>
            {categories.map((c) => (
              <button key={c.id} onClick={() => setCategory(c.slug)}
                className={`chip shrink-0 ${activeCategory === c.slug ? 'chip-active' : ''}`}>{c.name}</button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative flex-1 lg:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search dishes or ingredients"
                className="input py-2.5 pl-9 text-[13px]" />
            </div>
            <div className="relative">
              <SlidersHorizontal size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
              <select value={sort} onChange={(e) => setSort(e.target.value)}
                className="input w-[190px] cursor-pointer appearance-none py-2.5 pl-8 pr-3 text-[13px]">
                {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>

      <section className="container-x py-12">
        <p className="mb-6 text-xs uppercase tracking-[0.2em] text-ink/40">{filtered.length} {filtered.length === 1 ? 'dish' : 'dishes'}</p>
        {loading ? <CardSkeleton count={6} /> : filtered.length === 0 ? (
          <EmptyState icon={UtensilsCrossed} title="Nothing matches that" message="Try another search, or clear the filters to see the full menu."
            action={<button onClick={() => { setQuery(''); setCategory('all') }} className="btn-outline">Clear filters</button>} />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => <ProductCard key={item.id} item={item} />)}
          </div>
        )}
      </section>
    </div>
  )
}
