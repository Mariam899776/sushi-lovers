import { useState } from 'react'
import { Search, PackageSearch } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { formatDateTime, money } from '../lib/format'
import OrderTracker from '../components/OrderTracker'

export default function TrackOrder() {
  const [number, setNumber] = useState('')
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError(''); setResult(null)
    const { data, error: err } = await supabase.rpc('track_order', { p_number: number.trim(), p_phone: phone.trim() })
    setBusy(false)
    if (err) { setError('Something went wrong. Try again.'); return }
    if (!data?.found) { setError('We could not find an order with that number and phone.'); return }
    setResult(data)
  }

  return (
    <div className="pt-[120px] pb-24">
      <div className="container-x max-w-2xl">
        <p className="eyebrow">Order status</p>
        <h1 className="h-serif mt-3">Track your order</h1>
        <p className="mt-3 text-sm text-ink/55">Enter the order number from your confirmation and the phone you ordered with.</p>

        <form onSubmit={submit} className="card mt-8 space-y-4 p-6">
          <div><label className="label">Order number</label>
            <input required value={number} onChange={(e) => setNumber(e.target.value)} placeholder="SL-251206-0001" className="input" /></div>
          <div><label className="label">Phone</label>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" className="input" inputMode="tel" /></div>
          <button type="submit" disabled={busy} className="btn-primary w-full"><Search size={15} /> {busy ? 'Looking…' : 'Find my order'}</button>
          {error && <p className="text-xs text-crimson">{error}</p>}
        </form>

        {result && (
          <div className="card mt-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-2xl">{result.order_number}</p>
                <p className="text-xs text-ink/45">Placed {formatDateTime(result.created_at)} · {money(result.total)}</p>
              </div>
              <span className="rounded-full bg-ink/5 px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-ink/60">{result.status.replace(/_/g, ' ')}</span>
            </div>
            <div className="mt-6"><OrderTracker status={result.status} events={result.events || []} /></div>
          </div>
        )}

        {!result && (
          <div className="mt-10 flex items-start gap-3 rounded-xl border border-dashed border-ink/15 p-5 text-sm text-ink/50">
            <PackageSearch size={18} className="mt-0.5 shrink-0 text-ink/30" />
            Orders placed while signed in also appear under <a href="/account/orders" className="link-quiet ml-1">my orders</a>.
          </div>
        )}
      </div>
    </div>
  )
}
