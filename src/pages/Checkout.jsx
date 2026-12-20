import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CreditCard, Banknote, Tag, ShieldCheck, ArrowLeft } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../lib/useSettings'
import { useToast } from '../context/ToastContext'
import { money } from '../lib/format'
import { toCents, fromCents } from '../lib/money'
import { PageLoader } from '../components/Loader'

export default function Checkout() {
  const { items, subtotalCents, clear } = useCart()
  const { user, profile } = useAuth()
  const settings = useSettings()
  const { error, success } = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', phone: '', email: '', street: '', building: '', area: '', zone: '', notes: '' })
  const [payment, setPayment] = useState('cod')
  const [coupon, setCoupon] = useState('')
  const [applied, setApplied] = useState(null)
  const [couponBusy, setCouponBusy] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [saveAddress, setSaveAddress] = useState(true)

  useEffect(() => {
    if (profile) {
      setForm((f) => ({
        ...f,
        name: f.name || profile.full_name || '',
        phone: f.phone || profile.phone || '',
        email: f.email || profile.email || '',
      }))
    }
  }, [profile])

  useEffect(() => {
    if (!user) return
    supabase.from('addresses').select('*').eq('user_id', user.id).order('is_default', { ascending: false }).limit(1).maybeSingle()
      .then(({ data }) => {
        if (!data) return
        setForm((f) => ({
          ...f,
          street: f.street || data.street || '',
          building: f.building || data.building || '',
          area: f.area || data.area || '',
          zone: f.zone || data.area || '',
        }))
      })
  }, [user])

  const zones = settings.delivery_zones || []
  const zoneFeeCents = useMemo(() => {
    const found = zones.find((z) => z.name.toLowerCase() === (form.zone || '').toLowerCase())
    return found ? toCents(found.fee) : toCents(settings.delivery_fee || 0)
  }, [zones, form.zone, settings.delivery_fee])

  const deliveryCents = subtotalCents >= toCents(settings.free_delivery_threshold || 0) ? 0 : zoneFeeCents
  const discountCents = toCents(applied?.discount || 0)
  const totalCents = Math.max(0, subtotalCents - discountCents) + deliveryCents

  async function applyCoupon() {
    if (!coupon.trim()) return
    setCouponBusy(true)
    const { data, error: err } = await supabase.rpc('validate_coupon', { p_code: coupon.trim(), p_subtotal: fromCents(subtotalCents) })
    setCouponBusy(false)
    if (err) { error('Could not check that code right now.'); return }
    if (!data?.valid) { setApplied(null); error(data?.message || 'That code cannot be used.'); return }
    setApplied(data)
    success(`${data.code} applied: ${money(data.discount)} off`)
  }

  async function placeOrder(e) {
    e.preventDefault()
    if (items.length === 0) { error('Your cart is empty.'); return }
    if (!form.name.trim() || !form.phone.trim() || !form.street.trim() || !form.area.trim()) {
      error('Name, phone, street and area are required.'); return
    }
    setPlacing(true)
    const payload = items.map((i) => ({
      item_id: i.id,
      qty: i.qty,
      options: (Array.isArray(i.options) ? i.options : []).map((o) => ({ group: o.group, name: o.name })),
      instructions: i.instructions || null,
    }))
    const customer = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      zone: form.zone || form.area,
      notes: form.notes.trim(),
      address: { street: form.street.trim(), building: form.building.trim(), area: form.area.trim(), city: 'Cairo' },
    }
    const { data, error: err } = await supabase.rpc('place_order', {
      p_items: payload,
      p_customer: customer,
      p_payment: payment,
      p_coupon: applied?.code || null,
    })
    if (err) {
      setPlacing(false)
      error(err.message || 'Could not place the order.')
      return
    }
    if (user && saveAddress) {
      await supabase.from('addresses').insert({
        user_id: user.id, label: 'Delivery', full_name: form.name.trim(), phone: form.phone.trim(),
        street: form.street.trim(), building: form.building.trim(), area: form.area.trim(), city: 'Cairo',
      })
    }
    clear()
    setPlacing(false)
    // Tell the shop about the order. The site is static, so this goes to a small function on
    // the database project, which is where the email key lives. Only the order number and the
    // phone go up; the function reads the order back from the database itself, so nothing the
    // browser sends can change what the shop is told. A failure here must never block the
    // customer's confirmation page.
    const notifyUrl = import.meta.env.VITE_NOTIFY_URL || 'https://pflwtvbrwrulppagsehf.supabase.co/functions/v1/notify-order'
    fetch(notifyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order_number: data.order_number, phone: customer.phone }),
    }).then((response) => {
      // A quiet failure here is how the shop stops hearing about orders, so leave a trace
      // in the console. It still never blocks the customer's confirmation page.
      if (!response.ok) console.error('[notify-order] email request failed', response.status)
    }).catch((error) => {
      console.error('[notify-order] email request failed', error)
    })
    navigate(`/order/${data.order_number}`, { state: { placed: data, customer, items } })
  }

  if (items.length === 0) {
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center pt-[110px] text-center">
        <h1 className="font-display text-4xl">Nothing to check out</h1>
        <p className="mt-2 text-sm text-ink/50">Your cart is empty.</p>
        <Link to="/menu" className="btn-primary mt-6">Explore the menu</Link>
      </div>
    )
  }

  return (
    <div className="pt-[120px] pb-20">
      <div className="container-x">
        <Link to="/cart" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-ink/45 hover:text-crimson">
          <ArrowLeft size={14} /> Back to cart
        </Link>
        <h1 className="mt-4 font-display text-4xl sm:text-5xl">Checkout</h1>

        <form onSubmit={placeOrder} className="mt-10 grid gap-10 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="space-y-8">
            <section className="card p-6">
              <h2 className="font-display text-2xl">Delivery details</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div><label className="label">Full name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" placeholder="Your name" /></div>
                <div><label className="label">Phone *</label>
                  <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" placeholder="01xxxxxxxxx" inputMode="tel" /></div>
                <div className="sm:col-span-2"><label className="label">Email (for the receipt)</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" placeholder="you@email.com" /></div>
                <div className="sm:col-span-2"><label className="label">Street *</label>
                  <input required value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className="input" placeholder="Street name and number" /></div>
                <div><label className="label">Building / apartment</label>
                  <input value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} className="input" placeholder="Building, floor, apartment" /></div>
                <div><label className="label">Area *</label>
                  <input required value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="input" placeholder="Maadi, Zamalek…" /></div>
                <div className="sm:col-span-2"><label className="label">Delivery zone</label>
                  <select value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} className="input">
                    <option value="">Choose the zone for the delivery fee</option>
                    {zones.map((z) => <option key={z.name} value={z.name}>{z.name} — {money(z.fee)}</option>)}
                  </select></div>
                <div className="sm:col-span-2"><label className="label">Delivery instructions</label>
                  <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input resize-none" placeholder="Gate code, landmark, call on arrival…" /></div>
              </div>
              {user && (
                <label className="mt-4 flex items-center gap-2 text-xs text-ink/55">
                  <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="accent-crimson" />
                  Save this address to my account
                </label>
              )}
              {!user && <p className="mt-4 text-xs text-ink/45">Checking out as a guest. <Link to="/login" className="link-quiet">Sign in</Link> to keep your order history.</p>}
            </section>

            <section className="card p-6">
              <h2 className="font-display text-2xl">Payment</h2>
              <div className="mt-4 space-y-3">
                <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${payment === 'cod' ? 'border-crimson bg-crimson/5' : 'border-ink/12'}`}>
                  <input type="radio" name="payment" checked={payment === 'cod'} onChange={() => setPayment('cod')} className="mt-1 accent-crimson" />
                  <span>
                    <span className="flex items-center gap-2 text-sm font-medium"><Banknote size={15} /> Cash on delivery</span>
                    <span className="mt-0.5 block text-xs text-ink/50">Pay the courier when your order arrives.</span>
                  </span>
                </label>
                <label className={`flex items-start gap-3 rounded-xl border p-4 ${settings.payment_card ? 'cursor-pointer border-ink/12' : 'cursor-not-allowed border-ink/10 bg-ink/[0.02]'}`}>
                  <input type="radio" name="payment" disabled={!settings.payment_card} className="mt-1 accent-crimson" />
                  <span>
                    <span className="flex items-center gap-2 text-sm font-medium text-ink/60"><CreditCard size={15} /> Card online
                      <span className="rounded-full bg-ink/8 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-ink/45">Soon</span>
                    </span>
                    <span className="mt-0.5 block text-xs text-ink/45">
                      Card payments are not connected yet. Cash on delivery is available now, and card checkout will switch on with our payment provider.
                    </span>
                  </span>
                </label>
              </div>
            </section>
          </div>

          <aside className="h-fit space-y-4 lg:sticky lg:top-[100px]">
            <div className="card p-6">
              <h2 className="font-display text-2xl">Your order</h2>
              <div className="mt-4 space-y-3">
                {items.map((i) => (
                  <div key={i.lineId} className="flex justify-between gap-3 text-sm">
                    <span className="text-ink/65">{i.qty} × {i.name}
                      {i.summary && <span className="block text-[11px] text-ink/35">{i.summary}</span>}
                    </span>
                    <span className="shrink-0 font-medium">{money(i.unitPrice * i.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-ink/10 pt-4">
                <label className="label">Discount code</label>
                <div className="flex gap-2">
                  <input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="WELCOME10" className="input" />
                  <button type="button" onClick={applyCoupon} disabled={couponBusy} className="btn-dark px-4">
                    <Tag size={14} /> {couponBusy ? '…' : 'Apply'}
                  </button>
                </div>
                {applied && <p className="mt-2 text-[11px] text-emerald-700">{applied.code} applied — {money(applied.discount)} off</p>}
              </div>

              <div className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
                <div className="flex justify-between text-ink/60"><span>Subtotal</span><span>{money(fromCents(subtotalCents))}</span></div>
                {discountCents > 0 && <div className="flex justify-between text-emerald-700"><span>Discount</span><span>−{money(fromCents(discountCents))}</span></div>}
                <div className="flex justify-between text-ink/60"><span>Delivery {form.zone ? `(${form.zone})` : ''}</span><span>{deliveryCents === 0 ? 'Free' : money(fromCents(deliveryCents))}</span></div>
                <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-medium"><span>Total</span><span>{money(fromCents(totalCents))}</span></div>
              </div>

              <button type="submit" disabled={placing} className="btn-primary mt-5 w-full">
                {placing ? 'Placing order…' : `Place order · ${money(fromCents(totalCents))}`}
              </button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-ink/40">
                <ShieldCheck size={12} /> Prices are verified on our server before the order is created.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  )
}
