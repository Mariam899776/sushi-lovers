export function Spinner({ className = '' }) {
  return (
    <span className={`inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />
  )
}

export function PageLoader({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4 text-ink/40">
      <span className="h-9 w-9 animate-spin rounded-full border-2 border-ink/15 border-t-crimson" />
      <p className="text-xs uppercase tracking-[0.3em]">{label}</p>
    </div>
  )
}

export function CardSkeleton({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
          <div className="h-52 animate-pulse bg-ink/5" />
          <div className="space-y-3 p-5">
            <div className="h-4 w-2/3 animate-pulse rounded bg-ink/10" />
            <div className="h-3 w-full animate-pulse rounded bg-ink/5" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-ink/5" />
          </div>
        </div>
      ))}
    </div>
  )
}
