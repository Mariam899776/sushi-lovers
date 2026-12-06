import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import AuthShell from './AuthShell'

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      await resetPassword(email.trim())
      setSent(true)
    } catch (err) {
      setError(err.message || 'Could not send the reset link.')
    } finally { setBusy(false) }
  }

  return (
    <AuthShell title="Reset your password" subtitle="We will email you a secure link to set a new one."
      image="https://images.unsplash.com/photo-1615361200098-9e630ec29b4e?w=1400&q=80"
      footer={<Link to="/login" className="link-quiet">Back to sign in</Link>}>
      {sent ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
          If an account exists for {email}, a reset link is on its way. Open it on this device to set a new password.
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="you@email.com" /></div>
          {error && <p className="rounded-lg bg-crimson/5 px-3 py-2 text-xs text-crimson">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Sending…' : 'Send reset link'}</button>
        </form>
      )}
    </AuthShell>
  )
}
