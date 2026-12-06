import { NavLink, Outlet } from 'react-router-dom'
import { User, MapPin, ShoppingBag, Heart } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const links = [
  { to: '/account', label: 'Profile', icon: User, end: true },
  { to: '/account/orders', label: 'My orders', icon: ShoppingBag },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
  { to: '/account/favorites', label: 'Favorites', icon: Heart },
]

export default function AccountLayout() {
  const { profile, user } = useAuth()
  return (
    <div className="pt-[110px] pb-20">
      <div className="container-x">
        <p className="eyebrow">Account</p>
        <h1 className="h-serif mt-2">Hello{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}</h1>
        <p className="mt-2 text-sm text-ink/50">{user?.email}</p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[220px_1fr]">
          <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
            {links.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end}
                className={({ isActive }) => `flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm transition ${isActive ? 'bg-ink text-washi' : 'text-ink/60 hover:bg-ink/5'}`}>
                <Icon size={15} /> {label}
              </NavLink>
            ))}
          </nav>
          <div><Outlet /></div>
        </div>
      </div>
    </div>
  )
}
