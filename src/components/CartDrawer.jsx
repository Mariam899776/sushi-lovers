import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { money } from '../lib/format'
import { toCents, fromCents } from '../lib/money'
import { useSettings } from '../lib/useSettings'

export default function CartDrawer() {
  const { items, isOpen, closeCart, setQty, removeItem, subtotalCents, count } = useCart()
  const settings = useSettings()
  const navigate = useNavigate()

  if (!isOpen) return null
  const deliveryFeeCents = subtotalCents >= toCents(settings.free_delivery_threshold || 0) ? 0 : toCents(settings.delivery_fee || 0)

  return (
    <div className="fixed inset-0 z-[80] flex justify-end bg-ink/50 backdrop-blur-sm" onClick={closeCart}>
      <aside className="flex h-full w-full max-w-md flex-col bg-washi shadow-soft animate-fadeIn" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag size={18} className="text-crimson" />
            <h3 className="font-display text-xl">Your order ({count})</h3>
          </div>
          <button onClick={closeCart} className="rounded-full p-1.5 text-ink/40 hover:bg-ink/5 hover:text-ink" aria-label="Close cart"><X size={18} /></button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ink/5 text-ink/30"><ShoppingBag size={26} /></span>
            <p className="text-sm text-ink/55">Your cart is empty. The counter is waiting.</p>
            <Link to="/menu" onClick={closeCart} className="btn-primary">Explore the menu</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
              {items.map((item) => (
                <div key={item.lineId} className="flex gap-3">
                  <img src={item.image} alt={item.name} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                      <button onClick={() => removeItem(item.lineId)} className="text-ink/25 transition hover:text-crimson" aria-label="Remove"><Trash2 size={15} /></button>
                    </div>
                    {item.summary && <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-ink/45">{item.summary}</p>}
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-ink/15 bg-white">
                        <button onClick={() => setQty(item.lineId, item.qty - 1)} className="px-2 py-1 text-ink/50 hover:text-ink" aria-label="Decrease"><Minus size={12} /></button>
                        <span className="min-w-6 text-center text-xs font-medium">{item.qty}</span>
                        <button onClick={() => setQty(item.lineId, item.qty + 1)} className="px-2 py-1 text-ink/50 hover:text-ink" aria-label="Increase"><Plus size={12} /></button>
                      </div>
                      <span className="text-sm font-medium">{money(item.unitPrice * item.qty)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-ink/10 bg-white/60 px-5 py-5">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-ink/60"><span>Subtotal</span><span>{money(fromCents(subtotalCents))}</span></div>
                <div className="flex justify-between text-ink/60">
                  <span>Delivery</span><span>{deliveryFeeCents === 0 ? 'Free' : money(fromCents(deliveryFeeCents))}</span>
                </div>
                <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-medium text-ink">
                  <span>Total</span><span>{money(fromCents(subtotalCents + deliveryFeeCents))}</span>
                </div>
              </div>
              <button onClick={() => { closeCart(); navigate('/checkout') }} className="btn-primary mt-4 w-full">Checkout</button>
              <Link to="/cart" onClick={closeCart} className="mt-2 block text-center text-xs uppercase tracking-[0.18em] text-ink/45 hover:text-crimson">View full cart</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
