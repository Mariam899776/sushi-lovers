import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import AuthShell from './AuthShell'

export default function Register() {
  const { signUp } = useAuth()
  const { success } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirm: '' })
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(e) {
    e.preventDefault()
    setMessage('')
    if (form.password.length < 6) { setMessage('Use at least 6 characters for the password.'); return }
    if (form.password !== form.confirm) { setMessage('The two passwords do not match.'); return }
    setBusy(true)
    try {
      const data = await signUp({ email: form.email.trim(), password: form.password, fullName: form.fullName.trim(), phone: form.phone.trim() })
      if (data.session) {
        success('Account created. Welcome to the counter.')
        navigate('/account', { replace: true })
      } else {
        setMessage('Check your email to confirm the account, then sign in.')
      }
    } catch (err) {
      setMessage(err.message?.includes('already') ? 'That email already has an account. Try signing in.' : (err.message || 'Could not create the account.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Create an account" subtitle="Order faster, keep your favorites, track every delivery."
      image="https://images.unsplash.com/photo-1553621042-f6e147245754?w=1400&q=80"
      footer={<span>Already have an account? <Link to="/login" className="link-quiet">Sign in</Link></span>}>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">Full name</label>
          <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="input" placeholder="Mariam Shebl" /></div>
        <div><label className="label">Email</label>
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" placeholder="you@email.com" /></div>
        <div><label className="label">Phone</label>
          <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" placeholder="01xxxxxxxxx" inputMode="tel" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Password</label>
            <input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input" placeholder="••••••••" /></div>
          <div><label className="label">Confirm</label>
            <input required type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className="input" placeholder="••••••••" /></div>
        </div>
        {message && <p className="rounded-lg bg-crimson/5 px-3 py-2 text-xs text-crimson">{message}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Creating…' : 'Create account'}</button>
        <p className="text-[11px] leading-relaxed text-ink/40">By creating an account you agree to our terms and privacy policy.</p>
      </form>
    </AuthShell>
  )
}
