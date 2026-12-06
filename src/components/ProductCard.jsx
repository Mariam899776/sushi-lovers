import { Link } from 'react-router-dom'
import { Plus, Flame } from 'lucide-react'
import { money } from '../lib/format'
import Rating from './Rating'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'

export default function ProductCard({ item, compact = false }) {
  const { addItem } = useCart()
  const { success } = useToast()

  function quickAdd(e) {
    e.preventDefault()
    e.stopPropagation()
    addItem({
      id: item.id,
      name: item.name,
      image: item.image_url,
      unitPrice: Number(item.price),
      qty: 1,
      options: {},
      summary: '',
    })
    success(`${item.name} added to your order`)
  }

  return (
    <Link to={`/menu/${item.slug}`} className="group block overflow-hidden rounded-2xl border border-ink/10 bg-white transition duration-500 hover:-translate-y-1 hover:shadow-soft">
      <div className="relative aspect-[4/3] overflow-hidden bg-ink/5">
        <img src={item.image_url} alt={item.name} loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {item.is_new && <span className="rounded-full bg-ink/85 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-washi">New</span>}
          {item.is_popular && <span className="rounded-full bg-crimson px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white">Popular</span>}
        </div>
        {!item.is_available && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink/55">
            <span className="rounded-full bg-washi px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em]">Sold out</span>
          </div>
        )}
        <button onClick={quickAdd} disabled={!item.is_available}
          className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-washi text-ink shadow-soft transition hover:bg-crimson hover:text-white disabled:hidden"
          aria-label={`Add ${item.name} to cart`}>
          <Plus size={18} />
        </button>
      </div>
      <div className={compact ? 'p-4' : 'p-5'}>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg leading-tight text-ink">{item.name}</h3>
          <span className="shrink-0 text-sm font-medium text-crimson">{money(item.price)}</span>
        </div>
        {!compact && <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-ink/50">{item.description}</p>}
        <div className="mt-3 flex items-center justify-between">
          <Rating value={item.rating} count={item.review_count} size={12} />
          {item.spice_level > 0 && (
            <span className="flex items-center gap-0.5 text-crimson">
              {Array.from({ length: item.spice_level }).map((_, i) => <Flame key={i} size={11} />)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
