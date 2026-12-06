import { useState } from 'react'
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, UtensilsCrossed, FolderTree, ClipboardList, Users, Ticket, Settings, BarChart3, ExternalLink, LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const nav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/menu', label: 'Menu', icon: UtensilsCrossed },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/coupons', label: 'Offers', icon: Ticket },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

export default function AdminLayout() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-washi">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-washi/30 font-display text-lg">寿</span>
        <div>
          <p className="font-display text-lg leading-none tracking-[0.14em]">SUSHI LOVERS</p>
          <p className="mt-1 text-[9px] uppercase tracking-[0.3em] text-washi/40">Admin</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] transition ${isActive ? 'bg-crimson text-white' : 'text-washi/60 hover:bg-white/5 hover:text-washi'}`}>
            <Icon size={16} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-washi/60 hover:bg-white/5 hover:text-washi">
          <ExternalLink size={15} /> View storefront
        </Link>
        <button onClick={async () => { await signOut(); navigate('/') }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] text-washi/60 hover:bg-white/5 hover:text-washi">
          <LogOut size={15} /> Sign out
        </button>
        <p className="px-3 pt-2 text-[10px] text-washi/25">{profile?.email}</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-washi">
      <aside className="fixed inset-y-0 left-0 hidden w-60 lg:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-60">{sidebar}</div>
          <button onClick={() => setOpen(false)} className="flex-1 bg-ink/50 backdrop-blur-sm" aria-label="Close menu" />
        </div>
      )}
      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-ink/10 bg-washi/95 px-5 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-ink/60 hover:bg-ink/5" aria-label="Open menu"><Menu size={18} /></button>
          <span className="font-display tracking-[0.14em]">SUSHI LOVERS</span>
          <span className="w-8" />
        </header>
        <main className="p-5 sm:p-8"><Outlet /></main>
      </div>
    </div>
  )
}
