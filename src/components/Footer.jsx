import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Instagram, Facebook, Mail, Phone, MapPin, Send } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useSettings } from '../lib/useSettings'
import { useToast } from '../context/ToastContext'

export default function Footer() {
  const settings = useSettings()
  const { success, error } = useToast()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)

  async function subscribe(e) {
    e.preventDefault()
    if (!email.includes('@')) { error('Enter a valid email address'); return }
    setBusy(true)
    const { error: err } = await supabase.from('newsletter_subscribers').insert({ email: email.trim().toLowerCase() })
    setBusy(false)
    if (err && err.code !== '23505') { error('Could not subscribe right now. Try again.'); return }
    setEmail('')
    success('You are on the list. Watch your inbox for seasonal menus.')
  }

  return (
    <footer className="bg-ink text-washi">
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-washi/30 font-display text-lg">寿</span>
            <span className="font-display text-xl tracking-[0.16em]">SUSHI LOVERS</span>
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-washi/55">
            A modern Japanese kitchen in Cairo. Hand-cut fish, aged rice, and the quiet discipline of the sushi counter.
          </p>
          <div className="mt-6 flex gap-3">
            {settings.instagram && (
              <a href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"
                className="rounded-full border border-washi/20 p-2.5 text-washi/60 transition hover:border-crimson hover:text-crimson-light"><Instagram size={16} /></a>
            )}
            {settings.facebook && (
              <a href={settings.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"
                className="rounded-full border border-washi/20 p-2.5 text-washi/60 transition hover:border-crimson hover:text-crimson-light"><Facebook size={16} /></a>
            )}
          </div>
        </div>

        <div>
          <h4 className="text-[11px] uppercase tracking-[0.3em] text-washi/40">Explore</h4>
          <ul className="mt-5 space-y-3 text-sm text-washi/65">
            <li><Link className="transition hover:text-crimson-light" to="/menu">Full Menu</Link></li>
            <li><Link className="transition hover:text-crimson-light" to="/menu?category=combos-platters">Combos & Platters</Link></li>
            <li><Link className="transition hover:text-crimson-light" to="/about">Our Story</Link></li>
            <li><Link className="transition hover:text-crimson-light" to="/contact">Opening Hours</Link></li>
            <li><Link className="transition hover:text-crimson-light" to="/track">Track an Order</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] uppercase tracking-[0.3em] text-washi/40">Visit</h4>
          <ul className="mt-5 space-y-3 text-sm text-washi/65">
            <li className="flex gap-3"><MapPin size={15} className="mt-0.5 shrink-0 text-crimson-light" />{settings.address}</li>
            <li className="flex gap-3"><Phone size={15} className="mt-0.5 shrink-0 text-crimson-light" /><a href={`tel:${settings.phone}`} className="hover:text-washi">{settings.phone}</a></li>
            <li className="flex gap-3"><Mail size={15} className="mt-0.5 shrink-0 text-crimson-light" /><a href={`mailto:${settings.email}`} className="hover:text-washi">{settings.email}</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] uppercase tracking-[0.3em] text-washi/40">Newsletter</h4>
          <p className="mt-5 text-sm leading-relaxed text-washi/55">Seasonal menus, chef's tables and quiet offers. No noise.</p>
          <form onSubmit={subscribe} className="mt-4 flex items-center gap-2 rounded-full border border-washi/20 p-1.5 focus-within:border-crimson">
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="your@email.com"
              className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm text-washi placeholder:text-washi/35 focus:outline-none" />
            <button type="submit" disabled={busy} aria-label="Subscribe"
              className="rounded-full bg-crimson p-2 text-white transition hover:bg-crimson-dark disabled:opacity-60">
              <Send size={14} />
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-washi/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-[11px] uppercase tracking-[0.18em] text-washi/35 sm:flex-row">
          <p>© {new Date().getFullYear()} Sushi Lovers. All rights reserved.</p>
          <p>Cairo · Egypt · Cash on delivery available</p>
        </div>
      </div>
    </footer>
  )
}
