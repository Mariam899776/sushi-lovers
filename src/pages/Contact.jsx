import { MapPin, Phone, Mail, Clock, MessageCircle } from 'lucide-react'
import { useSettings } from '../lib/useSettings'
import { formatWhatsApp } from '../lib/whatsapp'

export default function Contact() {
  const settings = useSettings()
  const wa = formatWhatsApp(settings.whatsapp || settings.phone)

  return (
    <div className="pt-[120px] pb-24">
      <div className="container-x">
        <p className="eyebrow">Visit us</p>
        <h1 className="h-serif mt-3">Find the counter</h1>

        <div className="mt-10 grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-5">
            <div className="card p-5">
              <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-ink/40"><MapPin size={13} /> Address</p>
              <p className="mt-2 text-sm text-ink/75">{settings.address}</p>
            </div>
            <div className="card p-5">
              <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-ink/40"><Clock size={13} /> Opening hours</p>
              <ul className="mt-2 space-y-1 text-sm text-ink/75">
                {settings.opening_hours?.map((h) => <li key={h.day} className="flex justify-between gap-4"><span>{h.day}</span><span className="text-ink/55">{h.hours}</span></li>)}
              </ul>
            </div>
            <div className="card p-5">
              <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-ink/40">Contact</p>
              <div className="mt-2 space-y-2 text-sm text-ink/75">
                <p className="flex items-center gap-2"><Phone size={14} className="text-crimson" /><a href={`tel:${settings.phone}`} className="hover:text-crimson">{settings.phone}</a></p>
                <p className="flex items-center gap-2"><Mail size={14} className="text-crimson" /><a href={`mailto:${settings.email}`} className="hover:text-crimson">{settings.email}</a></p>
                {wa && <p className="flex items-center gap-2"><MessageCircle size={14} className="text-crimson" />
                  <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="hover:text-crimson">Message us on WhatsApp</a></p>}
              </div>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-ink/10">
            <iframe title="Map" src={`https://www.google.com/maps?q=${encodeURIComponent(settings.map_query || settings.address)}&output=embed`}
              className="h-full min-h-[460px] w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </div>
    </div>
  )
}
