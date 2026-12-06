import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import AuthShell from './AuthShell'

export default function ResetPassword() {
  const { updatePassword } = useAuth()
  const { success } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(e) {
    e.preventDefault()
    setMessage('')
    if (form.password.length < 6) { setMessage('Use at least 6 characters.'); return }
    if (form.password !== form.confirm) { setMessage('The two passwords do not match.'); return }
    setBusy(true)
    try {
      await updatePassword(form.password)
      success('Password updated')
      navigate('/account', { replace: true })
    } catch (err) {
      setMessage(err.message || 'Could not update the password. Open the link from your email again.')
    } finally { setBusy(false) }
  }

  return (
    <AuthShell title="Set a new password" subtitle="Choose something you have not used here before."
      image="https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=1400&q=80">
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label">New password</label>
          <input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input" /></div>
        <div><label className="label">Confirm password</label>
          <input required type="password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} className="input" /></div>
        {message && <p className="rounded-lg bg-crimson/5 px-3 py-2 text-xs text-crimson">{message}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Saving…' : 'Update password'}</button>
      </form>
    </AuthShell>
  )
}
