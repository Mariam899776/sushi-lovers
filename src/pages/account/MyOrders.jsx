import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, ArrowRight } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useToast } from '../../context/ToastContext'
import { money, formatDateTime } from '../../lib/format'
import { STATUS_LABEL, STATUS_TONE } from '../../lib/constants'
import EmptyState from '../../components/EmptyState'

export default function MyOrders() {
  const { user } = useAuth()
  const { addItem } = useCart()
  const { success } = useToast()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    supabase.from('orders').select('*, order_items(*)').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => { setOrders(data || []); setLoading(false) })
  }, [user])

  function reorder(order) {
    ;(order.order_items || []).forEach((i) => addItem({
      id: i.menu_item_id, name: i.name, image: i.image_url, unitPrice: Number(i.unit_price), qty: i.quantity,
      options: Array.isArray(i.options) ? i.options : [], summary: Array.isArray(i.options) ? i.options.map((o) => o.name).join(' · ') : '',
    }))
    success('Added back to your cart')
  }

  if (loading) return <p className="text-sm text-ink/45">Loading orders…</p>
  if (orders.length === 0) return <EmptyState icon={ShoppingBag} title="No orders yet" message="Your first box of sushi is one tap away."
    action={<Link to="/menu" className="btn-primary">Explore the menu</Link>} />

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl">My orders</h2>
      {orders.map((o) => (
        <div key={o.id} className="card p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-display text-xl">{o.order_number}</p>
              <p className="mt-0.5 text-xs text-ink/45">{formatDateTime(o.created_at)} · {o.order_items?.length || 0} items · {money(o.total)}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-[10px] uppercase tracking-[0.14em] ${STATUS_TONE[o.status] || 'bg-ink/5 text-ink/60'}`}>{STATUS_LABEL[o.status]}</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-3">
            <Link to={`/account/orders/${o.id}`} className="text-xs uppercase tracking-[0.16em] text-ink/50 hover:text-crimson">View details</Link>
            <button onClick={() => reorder(o)} className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-crimson hover:underline">Reorder <ArrowRight size={12} /></button>
          </div>
        </div>
      ))}
    </div>
  )
}
