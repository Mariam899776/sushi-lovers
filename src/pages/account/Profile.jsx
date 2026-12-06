import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'

export default function Profile() {
  const { profile, user, updateProfile, updatePassword } = useAuth()
  const { success, error } = useToast()
  const [form, setForm] = useState({ full_name: '', phone: '' })
  const [passwords, setPasswords] = useState({ password: '', confirm: '' })
  const [busy, setBusy] = useState(false)
  const [stats, setStats] = useState({ orders: 0, favorites: 0 })

  useEffect(() => {
    if (profile) setForm({ full_name: profile.full_name || '', phone: profile.phone || '' })
  }, [profile])

  useEffect(() => {
    if (!user) return
    Promise.all([
      supabase.from('orders').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      supabase.from('favorites').select('menu_item_id', { count: 'exact', head: true }).eq('user_id', user.id),
    ]).then(([o, f]) => setStats({ orders: o.count || 0, favorites: f.count || 0 }))
  }, [user])

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    try {
      await updateProfile({ full_name: form.full_name.trim(), phone: form.phone.trim() })
      success('Profile updated')
    } catch (err) { error(err.message || 'Could not save.') } finally { setBusy(false) }
  }

  async function changePassword(e) {
    e.preventDefault()
    if (passwords.password.length < 6) { error('Use at least 6 characters.'); return }
    if (passwords.password !== passwords.confirm) { error('The two passwords do not match.'); return }
    setBusy(true)
    try {
      await updatePassword(passwords.password)
      setPasswords({ password: '', confirm: '' })
      success('Password changed')
    } catch (err) { error(err.message || 'Could not change the password.') } finally { setBusy(false) }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card p-5"><p className="text-[10px] uppercase tracking-[0.18em] text-ink/40">Orders placed</p>
          <p className="mt-1 font-display text-3xl">{stats.orders}</p></div>
        <div className="card p-5"><p className="text-[10px] uppercase tracking-[0.18em] text-ink/40">Saved favorites</p>
          <p className="mt-1 font-display text-3xl">{stats.favorites}</p></div>
      </div>

      <form onSubmit={save} className="card p-6">
        <h2 className="font-display text-2xl">Personal information</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div><label className="label">Full name</label>
            <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input" /></div>
          <div><label className="label">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" /></div>
          <div className="sm:col-span-2"><label className="label">Email</label>
            <input value={user?.email || ''} disabled className="input bg-ink/[0.03] text-ink/50" /></div>
        </div>
        <button disabled={busy} className="btn-dark mt-5">Save changes</button>
      </form>

      <form onSubmit={changePassword} className="card p-6">
        <h2 className="font-display text-2xl">Change password</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div><label className="label">New password</label>
            <input type="password" value={passwords.password} onChange={(e) => setPasswords({ ...passwords, password: e.target.value })} className="input" /></div>
          <div><label className="label">Confirm</label>
            <input type="password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} className="input" /></div>
        </div>
        <button disabled={busy} className="btn-outline mt-5">Update password</button>
      </form>
    </div>
  )
}
