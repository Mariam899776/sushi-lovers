import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { PageLoader } from './Loader'

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <PageLoader label="Checking your session" />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

export function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()
  if (loading) return <PageLoader label="Checking access" />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (!isAdmin) {
    return (
      <div className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="font-display text-4xl">Staff only</h1>
        <p className="mt-3 max-w-sm text-sm text-ink/55">
          This area is for restaurant staff. If you should have access, ask an administrator to grant it to your account.
        </p>
        <a href="/" className="btn-outline mt-6">Back to the storefront</a>
      </div>
    )
  }
  return children
}
