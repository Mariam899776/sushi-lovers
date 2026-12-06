import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const remove = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), [])

  const push = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((list) => [...list, { id, message, type }])
    setTimeout(() => remove(id), 3800)
  }, [remove])

  const value = useMemo(() => ({
    toast: push,
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error'),
    info: (m) => push(m, 'info'),
  }), [push])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4 sm:bottom-6">
        {toasts.map((t) => (
          <div key={t.id}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-ink/10 bg-white px-4 py-3 shadow-soft animate-fadeUp">
            {t.type === 'error' ? <AlertCircle size={18} className="mt-0.5 shrink-0 text-crimson" />
              : t.type === 'info' ? <Info size={18} className="mt-0.5 shrink-0 text-ink/50" />
              : <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />}
            <p className="flex-1 text-sm leading-snug text-ink/80">{t.message}</p>
            <button onClick={() => remove(t.id)} className="text-ink/30 transition hover:text-ink" aria-label="Dismiss">
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
