import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { toCents, fromCents } from '../lib/money'

const CartContext = createContext(null)
const STORAGE_KEY = 'sushi-lovers-cart-v1'

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch { return [] }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStorage)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) } catch {}
  }, [items])

  const addItem = useCallback((item) => {
    setItems((list) => {
      const signature = JSON.stringify([item.id, item.options, item.instructions || ''])
      const existing = list.find((l) => JSON.stringify([l.id, l.options, l.instructions || '']) === signature)
      if (existing) {
        return list.map((l) => (l.lineId === existing.lineId ? { ...l, qty: l.qty + item.qty } : l))
      }
      return [...list, { ...item, lineId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }]
    })
    setIsOpen(true)
  }, [])

  const removeItem = useCallback((lineId) => setItems((list) => list.filter((l) => l.lineId !== lineId)), [])

  const setQty = useCallback((lineId, qty) => {
    setItems((list) => list.map((l) => (l.lineId === lineId ? { ...l, qty: Math.max(1, Math.min(30, qty)) } : l)))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const count = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items])
  // Added up in cents; the decimal is only what the pages print.
  const subtotalCents = useMemo(() => items.reduce((sum, i) => sum + toCents(i.unitPrice) * i.qty, 0), [items])
  const subtotal = fromCents(subtotalCents)

  const value = useMemo(() => ({
    items, addItem, removeItem, setQty, clear, count, subtotal, subtotalCents,
    isOpen, openCart: () => setIsOpen(true), closeCart: () => setIsOpen(false),
  }), [items, addItem, removeItem, setQty, clear, count, subtotal, subtotalCents, isOpen])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
