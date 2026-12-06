export default function SectionHeading({ eyebrow, title, subtitle, align = 'left', light = false }) {
  return (
    <div className={`max-w-2xl ${align === 'center' ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <p className={`eyebrow ${light ? 'text-crimson-light' : ''}`}>{eyebrow}</p>}
      <h2 className={`h-serif mt-3 ${light ? 'text-washi' : 'text-ink'}`}>{title}</h2>
      {subtitle && (
        <p className={`mt-4 text-[15px] leading-relaxed ${light ? 'text-washi/60' : 'text-ink/60'}`}>{subtitle}</p>
      )}
    </div>
  )
}
