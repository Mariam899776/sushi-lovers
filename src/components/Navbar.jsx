import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ShoppingBag, User, LogOut, LayoutDashboard, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useSettings } from '../lib/useSettings'

const links = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'Our Story' },
  { to: '/contact', label: 'Visit Us' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { user, profile, isAdmin, signOut } = useAuth()
  const { count, openCart } = useCart()
  const settings = useSettings()
  const location = useLocation()
  const navigate = useNavigate()
  const isHome = location.pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setOpen(false) }, [location.pathname])

  const solid = scrolled || !isHome

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50">
        {settings.announcement && (
          <div className="bg-ink text-center text-[11px] uppercase tracking-[0.22em] text-washi/70">
            <div className="container-x py-2">{settings.announcement}</div>
          </div>
        )}
        <header className={`transition-all duration-500 ${solid ? 'border-b border-ink/10 bg-washi/95 backdrop-blur' : 'bg-transparent'}`}>
          <div className="container-x flex h-[70px] items-center justify-between gap-4">
            <Link to="/" className={`flex items-center gap-2.5 ${solid ? 'text-ink' : 'text-white'}`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-current/40 font-display text-lg leading-none">寿</span>
              <span className="leading-tight">
                <span className="block font-display text-xl tracking-[0.16em]">SUSHI LOVERS</span>
                <span className={`block text-[9px] uppercase tracking-[0.42em] ${solid ? 'text-ink/45' : 'text-white/55'}`}>Tokyo · Cairo</span>
              </span>
            </Link>

            <nav className="hidden items-center gap-8 md:flex">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to}
                  className={({ isActive }) => `text-[12px] font-medium uppercase tracking-[0.2em] transition ${solid
                    ? (isActive ? 'text-crimson' : 'text-ink/65 hover:text-ink')
                    : (isActive ? 'text-white' : 'text-white/70 hover:text-white')}`}>
                  {l.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-1.5">
              <button onClick={() => navigate('/menu')} aria-label="Search the menu"
                className={`hidden rounded-full p-2.5 transition sm:block ${solid ? 'text-ink/70 hover:bg-ink/5' : 'text-white/80 hover:bg-white/10'}`}>
                <Search size={18} />
              </button>

              {user ? (
                <div className="relative group">
                  <button className={`flex items-center gap-2 rounded-full px-2.5 py-2 text-sm transition ${solid ? 'text-ink/75 hover:bg-ink/5' : 'text-white/85 hover:bg-white/10'}`}>
                    <User size={18} />
                    <span className="hidden max-w-[90px] truncate text-xs font-medium lg:block">
                      {profile?.full_name?.split(' ')[0] || 'Account'}
                    </span>
                  </button>
                  <div className="invisible absolute right-0 top-full w-52 translate-y-1 rounded-xl border border-ink/10 bg-white p-1.5 opacity-0 shadow-soft transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <Link to="/account" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink/75 hover:bg-ink/5"><User size={15} /> My account</Link>
                    <Link to="/account/orders" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink/75 hover:bg-ink/5"><ShoppingBag size={15} /> My orders</Link>
                    {isAdmin && (
                      <Link to="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-crimson hover:bg-crimson/5"><LayoutDashboard size={15} /> Admin dashboard</Link>
                    )}
                    <button onClick={async () => { await signOut(); navigate('/') }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink/75 hover:bg-ink/5">
                      <LogOut size={15} /> Sign out
                    </button>
                  </div>
                </div>
              ) : (
                <Link to="/login" className={`hidden rounded-full px-3 py-2 text-xs font-medium uppercase tracking-[0.16em] transition sm:block ${solid ? 'text-ink/70 hover:text-crimson' : 'text-white/80 hover:text-white'}`}>
                  Sign in
                </Link>
              )}

              <button onClick={openCart} aria-label="Open cart"
                className={`relative rounded-full p-2.5 transition ${solid ? 'text-ink/75 hover:bg-ink/5' : 'text-white/85 hover:bg-white/10'}`}>
                <ShoppingBag size={19} />
                {count > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-crimson px-1 text-[10px] font-semibold text-white">
                    {count}
                  </span>
                )}
              </button>

              <button onClick={() => setOpen(true)} aria-label="Open menu"
                className={`rounded-full p-2.5 transition md:hidden ${solid ? 'text-ink/75 hover:bg-ink/5' : 'text-white/85 hover:bg-white/10'}`}>
                <Menu size={20} />
              </button>
            </div>
          </div>
        </header>
      </div>

      {open && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-ink text-washi animate-fadeIn">
          <div className="container-x flex h-[70px] items-center justify-between">
            <span className="font-display text-xl tracking-[0.16em]">SUSHI LOVERS</span>
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-full p-2 text-washi/70 hover:bg-white/10"><X size={22} /></button>
          </div>
          <nav className="container-x flex flex-1 flex-col justify-center gap-2 pb-24">
            {links.map((l, i) => (
              <Link key={l.to} to={l.to} style={{ animationDelay: `${i * 60}ms` }}
                className="animate-fadeUp border-b border-white/10 py-5 font-display text-3xl text-washi/90 transition hover:text-crimson-light">
                {l.label}
              </Link>
            ))}
            <Link to={user ? '/account' : '/login'} className="animate-fadeUp border-b border-white/10 py-5 font-display text-3xl text-washi/90">
              {user ? 'My Account' : 'Sign In'}
            </Link>
            <Link to="/cart" className="animate-fadeUp py-5 font-display text-3xl text-washi/90">Cart ({count})</Link>
          </nav>
        </div>
      )}
    </>
  )
}
