import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import AuthShell from './AuthShell'

export default function Login() {
  const { signIn } = useAuth()
  const { success, error } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setMessage('')
    try {
      await signIn(form.email.trim(), form.password)
      success('Welcome back')
      navigate(location.state?.from || '/account', { replace: true })
    } catch (err) {
      setMessage(err.message?.includes('Invalid') ? 'That email and password do not match.' : (err.message || 'Could not sign in.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Sign in" subtitle="Your orders, favorites and addresses in one place."
      image="https://images.unsplash.com/photo-1617196034183-421b4917c92d?w=1400&q=80"
      footer={<span>New here? <Link to="/register" className="link-quiet">Create an account</Link></span>}>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">Email</label>
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" placeholder="you@email.com" /></div>
        <div>
          <div className="flex items-center justify-between"><label className="label">Password</label>
            <Link to="/forgot-password" className="mb-1.5 text-[11px] text-ink/45 hover:text-crimson">Forgot?</Link></div>
          <input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input" placeholder="••••••••" />
        </div>
        {message && <p className="rounded-lg bg-crimson/5 px-3 py-2 text-xs text-crimson">{message}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </AuthShell>
  )
}
