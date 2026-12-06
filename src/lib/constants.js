export const ORDER_FLOW = [
  { key: 'received', label: 'Order Received', note: 'We have your order.' },
  { key: 'confirmed', label: 'Confirmed', note: 'The kitchen accepted your order.' },
  { key: 'preparing', label: 'Preparing', note: 'Our chefs are rolling your sushi.' },
  { key: 'ready', label: 'Ready for Delivery', note: 'Packed and waiting for the courier.' },
  { key: 'out_for_delivery', label: 'Out for Delivery', note: 'On the way to you.' },
  { key: 'delivered', label: 'Delivered', note: 'Enjoy your meal.' },
]

export const ORDER_STATUSES = [
  ...ORDER_FLOW,
  { key: 'cancelled', label: 'Cancelled', note: 'This order was cancelled.' },
]

export const STATUS_LABEL = ORDER_STATUSES.reduce((acc, s) => ({ ...acc, [s.key]: s.label }), {})

export const STATUS_TONE = {
  received: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-sky-100 text-sky-800',
  preparing: 'bg-indigo-100 text-indigo-800',
  ready: 'bg-purple-100 text-purple-800',
  out_for_delivery: 'bg-crimson/10 text-crimson',
  delivered: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-ink/10 text-ink/60',
}

export const PAYMENT_LABEL = { cod: 'Cash on Delivery', card: 'Card (online)' }

export const DIETARY = ['Gluten', 'Dairy', 'Egg', 'Soy', 'Sesame', 'Fish', 'Shellfish', 'Nuts']
