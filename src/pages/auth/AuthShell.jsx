import { Link } from 'react-router-dom'

export default function AuthShell({ title, subtitle, image, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden lg:block">
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/20" />
        <div className="relative flex h-full flex-col justify-between p-12 text-washi">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-washi/40 font-display text-lg">寿</span>
            <span className="font-display text-xl tracking-[0.16em]">SUSHI LOVERS</span>
          </Link>
          <div>
            <p className="font-display text-3xl leading-snug">Fresh Ingredients.<br />Authentic Flavors.</p>
            <p className="mt-3 max-w-xs text-sm text-washi/55">A quiet counter, a cold fish delivery, and a rice pot that never stops.</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center bg-washi px-5 py-16 pt-[110px] lg:pt-16">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-ink/40 hover:text-crimson lg:hidden">
            <span className="font-display text-lg">寿</span> Sushi Lovers
          </Link>
          <h1 className="font-display text-4xl text-ink">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-ink/55">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-sm text-ink/55">{footer}</div>}
        </div>
      </div>
    </div>
  )
}
