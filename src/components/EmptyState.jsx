export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 bg-white/60 px-6 py-16 text-center">
      {Icon && (
        <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-ink/5 text-ink/40">
          <Icon size={22} />
        </span>
      )}
      <h3 className="font-display text-2xl text-ink">{title}</h3>
      {message && <p className="mt-2 max-w-sm text-sm text-ink/55">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
