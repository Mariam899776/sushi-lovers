import { Check, XCircle } from 'lucide-react'
import { ORDER_FLOW } from '../lib/constants'
import { formatDateTime } from '../lib/format'

export default function OrderTracker({ status, events = [] }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-crimson/20 bg-crimson/5 p-5">
        <XCircle size={20} className="mt-0.5 shrink-0 text-crimson" />
        <div>
          <p className="font-medium text-crimson">Order cancelled</p>
          <p className="mt-1 text-sm text-ink/60">
            {events.find((e) => e.status === 'cancelled')?.note || 'This order was cancelled. Contact us if this looks wrong.'}
          </p>
        </div>
      </div>
    )
  }

  const currentIndex = Math.max(0, ORDER_FLOW.findIndex((s) => s.key === status))
  const stampFor = (key) => events.find((e) => e.status === key)?.created_at

  return (
    <ol className="relative space-y-6 border-l border-ink/10 pl-6">
      {ORDER_FLOW.map((step, index) => {
        const done = index <= currentIndex
        const active = index === currentIndex
        const stamp = stampFor(step.key)
        return (
          <li key={step.key} className="relative">
            <span className={`absolute -left-[31px] flex h-4 w-4 items-center justify-center rounded-full border-2 ${
              done ? 'border-crimson bg-crimson text-white' : 'border-ink/15 bg-washi'}`}>
              {done && <Check size={9} strokeWidth={3} />}
            </span>
            <p className={`text-sm ${active ? 'font-semibold text-ink' : done ? 'text-ink/75' : 'text-ink/35'}`}>{step.label}</p>
            <p className={`mt-0.5 text-xs ${done ? 'text-ink/50' : 'text-ink/25'}`}>{step.note}</p>
            {stamp && <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-ink/35">{formatDateTime(stamp)}</p>}
          </li>
        )
      })}
    </ol>
  )
}
