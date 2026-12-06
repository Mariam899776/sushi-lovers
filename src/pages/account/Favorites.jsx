import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import ProductCard from '../../components/ProductCard'
import EmptyState from '../../components/EmptyState'

export default function Favorites() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    supabase.from('favorites').select('menu_item_id, menu_items(*)').eq('user_id', user.id)
      .then(({ data }) => { setItems((data || []).map((f) => f.menu_items).filter(Boolean)); setLoading(false) })
  }, [user])

  if (loading) return <p className="text-sm text-ink/45">Loading favorites…</p>
  if (items.length === 0) return <EmptyState icon={Heart} title="Nothing saved yet" message="Tap the heart on a dish and it will wait for you here."
    action={<Link to="/menu" className="btn-primary">Browse the menu</Link>} />

  return (
    <div>
      <h2 className="font-display text-2xl">Favorites</h2>
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        {items.map((i) => <ProductCard key={i.id} item={i} compact />)}
      </div>
    </div>
  )
}
