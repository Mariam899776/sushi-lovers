import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Heart, Minus, Plus, ShoppingBag, Flame, Info, ChevronRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { money, timeAgo } from '../lib/format'
import Rating from '../components/Rating'
import ProductCard from '../components/ProductCard'
import { PageLoader } from '../components/Loader'
import { toCents, fromCents } from '../lib/money'

export default function Dish() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addItem } = useCart()
  const { success, error, info } = useToast()

  const [item, setItem] = useState(null)
  const [options, setOptions] = useState([])
  const [reviews, setReviews] = useState([])
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [selections, setSelections] = useState({})
  const [qty, setQty] = useState(1)
  const [instructions, setInstructions] = useState('')
  const [favorite, setFavorite] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let alive = true
    async function load() {
      setLoading(true)
      const { data } = await supabase.from('menu_items').select('*').eq('slug', slug).maybeSingle()
      if (!alive) return
      if (!data) { setItem(null); setLoading(false); return }
      setItem(data)
      const [opts, revs, rel] = await Promise.all([
        supabase.from('menu_item_options').select('*').eq('menu_item_id', data.id).order('position'),
        supabase.from('reviews').select('*').eq('menu_item_id', data.id).eq('is_published', true).order('created_at', { ascending: false }),
        supabase.from('menu_items').select('*').eq('category_id', data.category_id).neq('id', data.id).limit(3),
      ])
      if (!alive) return
      setOptions(opts.data || [])
      setReviews(revs.data || [])
      setRelated(rel.data || [])
      const defaults = {}
      ;(opts.data || []).forEach((o) => {
        if (o.is_default) defaults[o.group_name] = [o]
      })
      setSelections(defaults)
      setLoading(false)
    }
    load()
    return () => { alive = false }
  }, [slug])

  useEffect(() => {
    if (!user || !item) { setFavorite(false); return }
    supabase.from('favorites').select('menu_item_id').eq('user_id', user.id).eq('menu_item_id', item.id).maybeSingle()
      .then(({ data }) => setFavorite(Boolean(data)))
  }, [user, item])

  const groups = useMemo(() => {
    const map = {}
    options.forEach((o) => { map[o.group_name] = [...(map[o.group_name] || []), o] })
    return map
  }, [options])

  const multiGroups = ['Extra Sauce', 'Add-ons']
  const unitPrice = useMemo(() => {
    const extrasCents = Object.values(selections).flat().reduce((sum, o) => sum + toCents(o.price_delta || 0), 0)
    return fromCents(toCents(item?.price || 0) + extrasCents)
  }, [selections, item])

  function toggle(group, option) {
    setSelections((prev) => {
      const current = prev[group] || []
      if (multiGroups.includes(group)) {
        const has = current.find((o) => o.id === option.id)
        return { ...prev, [group]: has ? current.filter((o) => o.id !== option.id) : [...current, option] }
      }
      return { ...prev, [group]: [option] }
    })
  }

  function addToCart() {
    if (!item.is_available) { error('This dish is sold out right now.'); return }
    const chosen = Object.entries(selections).flatMap(([group, opts]) => opts.map((o) => ({ group, name: o.option_name, price: Number(o.price_delta || 0) })))
    const summary = chosen.map((c) => c.name).join(' · ')
    addItem({
      id: item.id,
      name: item.name,
      image: item.image_url,
      unitPrice,
      qty,
      options: chosen,
      summary,
      instructions,
    })
    success(`${qty} × ${item.name} added to your order`)
  }

  async function toggleFavorite() {
    if (!user) { info('Sign in to save favorites.'); navigate('/login', { state: { from: `/menu/${slug}` } }); return }
    if (favorite) {
      await supabase.from('favorites').delete().eq('user_id', user.id).eq('menu_item_id', item.id)
      setFavorite(false)
    } else {
      const { error: err } = await supabase.from('favorites').insert({ user_id: user.id, menu_item_id: item.id })
      if (err) { error('Could not save that favorite.'); return }
      setFavorite(true)
      success('Saved to your favorites')
    }
  }

  async function submitReview(e) {
    e.preventDefault()
    if (!user) { info('Sign in to leave a review.'); return }
    if (!reviewForm.comment.trim()) { error('Write a line or two first.'); return }
    setSaving(true)
    const { error: err } = await supabase.from('reviews').insert({
      menu_item_id: item.id,
      user_id: user.id,
      author_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Guest',
      rating: reviewForm.rating,
      comment: reviewForm.comment.trim(),
    })
    setSaving(false)
    if (err) { error('Could not post that review.'); return }
    setReviewForm({ rating: 5, comment: '' })
    success('Thank you, your review is live.')
    const { data } = await supabase.from('reviews').select('*').eq('menu_item_id', item.id).eq('is_published', true).order('created_at', { ascending: false })
    setReviews(data || [])
  }

  if (loading) return <div className="pt-[130px]"><PageLoader label="Plating" /></div>
  if (!item) {
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center pt-[130px] text-center">
        <h1 className="font-display text-4xl">Dish not found</h1>
        <Link to="/menu" className="btn-outline mt-6">Back to the menu</Link>
      </div>
    )
  }

  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : item.rating

  return (
    <div className="pt-[100px]">
      <div className="container-x">
        <nav className="flex items-center gap-1.5 py-5 text-[11px] uppercase tracking-[0.16em] text-ink/40">
          <Link to="/" className="hover:text-crimson">Home</Link><ChevronRight size={11} />
          <Link to="/menu" className="hover:text-crimson">Menu</Link><ChevronRight size={11} />
          <span className="text-ink/70">{item.name}</span>
        </nav>

        <div className="grid gap-10 pb-16 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="overflow-hidden rounded-2xl bg-ink/5">
              <img src={item.image_url} alt={item.name} className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              {[['Ingredients', (item.ingredients || []).join(', ') || '—'],
                ['Allergens', (item.allergens || []).join(', ') || 'None'],
                ['Calories', item.calories ? `${item.calories} kcal` : '—']].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-ink/10 bg-white p-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-ink/40">{label}</p>
                  <p className="mt-1 text-[12px] leading-snug text-ink/70">{value}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {item.is_new && <span className="rounded-full bg-ink px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] text-washi">New</span>}
                  {item.is_popular && <span className="rounded-full bg-crimson px-2.5 py-1 text-[9px] uppercase tracking-[0.16em] text-white">Popular</span>}
                  {item.spice_level > 0 && (
                    <span className="flex items-center gap-0.5 rounded-full bg-crimson/10 px-2 py-1 text-crimson">
                      {Array.from({ length: item.spice_level }).map((_, i) => <Flame key={i} size={10} />)}
                    </span>
                  )}
                </div>
                <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">{item.name}</h1>
              </div>
              <button onClick={toggleFavorite} aria-label="Save to favorites"
                className={`rounded-full border p-3 transition ${favorite ? 'border-crimson bg-crimson text-white' : 'border-ink/15 text-ink/50 hover:border-crimson hover:text-crimson'}`}>
                <Heart size={17} className={favorite ? 'fill-current' : ''} />
              </button>
            </div>

            <div className="mt-3 flex items-center gap-4">
              <Rating value={avg} count={reviews.length} showValue />
              <span className="text-xs text-ink/40">Ready in about {item.prep_time} min</span>
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-ink/65">{item.description}</p>
            <p className="mt-5 font-display text-3xl text-crimson">{money(unitPrice)}</p>

            <div className="mt-7 space-y-6">
              {Object.entries(groups).map(([group, opts]) => (
                <div key={group}>
                  <div className="flex items-center justify-between">
                    <p className="label mb-0">{group}</p>
                    <span className="text-[10px] uppercase tracking-[0.14em] text-ink/35">
                      {multiGroups.includes(group) ? 'Optional' : 'Choose one'}
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {opts.map((o) => {
                      const active = (selections[group] || []).some((s) => s.id === o.id)
                      return (
                        <button key={o.id} onClick={() => toggle(group, o)}
                          className={`rounded-xl border px-3.5 py-2 text-[12.5px] transition ${active
                            ? 'border-crimson bg-crimson/5 text-crimson'
                            : 'border-ink/15 bg-white text-ink/65 hover:border-ink/35'}`}>
                          {o.option_name}
                          {Number(o.price_delta) > 0 && <span className="ml-1.5 text-[11px] text-ink/40">+{money(o.price_delta)}</span>}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}

              <div>
                <p className="label">Special instructions</p>
                <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={2}
                  placeholder="No wasabi, extra ginger, leave at the door…" className="input resize-none" />
              </div>
            </div>

            <div className="mt-7 flex items-center gap-3">
              <div className="flex items-center rounded-full border border-ink/15 bg-white">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3.5 py-3 text-ink/50 hover:text-ink" aria-label="Decrease quantity"><Minus size={14} /></button>
                <span className="min-w-8 text-center text-sm font-medium">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(30, q + 1))} className="px-3.5 py-3 text-ink/50 hover:text-ink" aria-label="Increase quantity"><Plus size={14} /></button>
              </div>
              <button onClick={addToCart} disabled={!item.is_available} className="btn-primary flex-1">
                <ShoppingBag size={16} /> {item.is_available ? `Add to cart · ${money(unitPrice * qty)}` : 'Sold out'}
              </button>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink/40">
              <Info size={12} /> Prices include VAT. Delivery is calculated at checkout.
            </p>
          </div>
        </div>

        <section className="border-t border-ink/10 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-3xl">Reviews</h2>
            <p className="text-xs uppercase tracking-[0.16em] text-ink/40">{reviews.length} from guests</p>
          </div>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
            <div className="space-y-5">
              {reviews.length === 0 && <p className="text-sm text-ink/50">No reviews yet. Be the first to write one.</p>}
              {reviews.map((r) => (
                <div key={r.id} className="rounded-2xl border border-ink/10 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-ink">{r.author_name}</p>
                    <Rating value={r.rating} size={12} />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-ink/65">{r.comment}</p>
                  <p className="mt-2 text-[11px] text-ink/35">{timeAgo(r.created_at)}</p>
                </div>
              ))}
            </div>
            <form onSubmit={submitReview} className="card h-fit p-5">
              <h3 className="font-display text-xl">Write a review</h3>
              <div className="mt-3 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" onClick={() => setReviewForm((f) => ({ ...f, rating: n }))} aria-label={`${n} stars`}>
                    <span className={`text-2xl ${n <= reviewForm.rating ? 'text-gold' : 'text-ink/20'}`}>★</span>
                  </button>
                ))}
              </div>
              <textarea value={reviewForm.comment} onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                rows={4} placeholder="How was it?" className="input mt-3 resize-none" />
              <button type="submit" disabled={saving} className="btn-dark mt-3 w-full">{saving ? 'Posting…' : 'Post review'}</button>
              {!user && <p className="mt-2 text-[11px] text-ink/40">You need an account to review. <Link to="/login" className="link-quiet">Sign in</Link></p>}
            </form>
          </div>
        </section>

        {related.length > 0 && (
          <section className="pb-20">
            <h2 className="font-display text-3xl">You might also like</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => <ProductCard key={r.id} item={r} compact />)}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
