import { Star } from 'lucide-react'

export default function Rating({ value = 5, count, size = 14, showValue = false }) {
  const rounded = Math.round(Number(value) || 0)
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={size}
            className={i <= rounded ? 'fill-gold text-gold' : 'fill-transparent text-ink/20'} />
        ))}
      </div>
      {showValue && <span className="text-xs font-medium text-ink/60">{Number(value).toFixed(1)}</span>}
      {typeof count === 'number' && <span className="text-xs text-ink/40">({count})</span>}
    </div>
  )
}
