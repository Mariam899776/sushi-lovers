import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useSettings } from '../lib/useSettings'
import { money } from '../lib/format'
import { toCents, fromCents } from '../lib/money'
import EmptyState from '../components/EmptyState'

export default function Cart() {
  const { items, setQty, removeItem, subtotalCents, clear } = useCart()
  const settings = useSettings()
  const navigate = useNavigate()
  const minCents = toCents(settings.min_order || 0)
  const deliveryCents = subtotalCents >= toCents(settings.free_delivery_threshold || 0) ? 0 : toCents(settings.delivery_fee || 0)

  return (
    <div className="pt-[120px] pb-20">
      <div className="container-x">
        <h1 className="font-display text-4xl sm:text-5xl">Your order</h1>
        <p className="mt-2 text-sm text-ink/50">Review the table before we send it to the kitchen.</p>

        {items.length === 0 ? (
          <div className="mt-10">
            <EmptyState icon={ShoppingBag} title="Your cart is empty" message="Pick a few rolls and come back. The counter is open."
              action={<Link to="/menu" className="btn-primary">Explore the menu</Link>} />
          </div>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white">
              {items.map((item) => (
                <div key={item.lineId} className="flex gap-4 p-5">
                  <img src={item.image} alt={item.name} className="h-24 w-24 rounded-xl object-cover" />
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-xl leading-tight">{item.name}</p>
                        {item.summary && <p className="mt-0.5 text-[12px] text-ink/45">{item.summary}</p>}
                        {item.instructions && <p className="mt-0.5 text-[12px] italic text-ink/40">“{item.instructions}”</p>}
                      </div>
                      <button onClick={() => removeItem(item.lineId)} className="text-ink/25 transition hover:text-crimson" aria-label="Remove item"><Trash2 size={16} /></button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-ink/15">
                        <button onClick={() => setQty(item.lineId, item.qty - 1)} className="px-3 py-1.5 text-ink/50 hover:text-ink" aria-label="Decrease"><Minus size={12} /></button>
                        <span className="min-w-6 text-center text-sm">{item.qty}</span>
                        <button onClick={() => setQty(item.lineId, item.qty + 1)} className="px-3 py-1.5 text-ink/50 hover:text-ink" aria-label="Increase"><Plus size={12} /></button>
                      </div>
                      <span className="font-medium">{money(item.unitPrice * item.qty)}</span>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between p-5">
                <button onClick={clear} className="text-xs uppercase tracking-[0.16em] text-ink/40 hover:text-crimson">Clear cart</button>
                <Link to="/menu" className="text-xs uppercase tracking-[0.16em] text-ink/40 hover:text-crimson">Add more dishes</Link>
              </div>
            </div>

            <aside className="h-fit rounded-2xl border border-ink/10 bg-white p-6">
              <h2 className="font-display text-2xl">Summary</h2>
              <div className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between text-ink/60"><span>Subtotal</span><span>{money(fromCents(subtotalCents))}</span></div>
                <div className="flex justify-between text-ink/60"><span>Delivery</span><span>{deliveryCents === 0 ? 'Free' : money(fromCents(deliveryCents))}</span></div>
                <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-medium"><span>Total</span><span>{money(fromCents(subtotalCents + deliveryCents))}</span></div>
              </div>
              {subtotalCents < minCents && (
                <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-[12px] text-amber-800">
                  Minimum order is {money(settings.min_order)}. Add {money(fromCents(minCents - subtotalCents))} more.
                </p>
              )}
              <button onClick={() => navigate('/checkout')} disabled={subtotalCents < minCents} className="btn-primary mt-5 w-full">
                Checkout <ArrowRight size={15} />
              </button>
              <p className="mt-3 text-center text-[11px] text-ink/40">Cash on delivery available across Cairo.</p>
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}
