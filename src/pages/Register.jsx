import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ErrorMessage from '../components/ErrorMessage'

export default function Register() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError(null)
    try {
      await register(form)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err)
    } finally { setBusy(false) }
  }

  return (
    <div className="mx-auto max-w-sm">
      <h1 className="mb-6 text-3xl font-bold">Daftar akun</h1>
      <ErrorMessage error={error} />
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label" htmlFor="name">Nama</label>
          <input id="name" required className="input" value={form.name} onChange={set('name')} /></div>
        <div><label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required className="input" value={form.email} onChange={set('email')} /></div>
        <div><label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" required className="input" value={form.password} onChange={set('password')} /></div>
        <div><label className="label" htmlFor="pc">Ulangi password</label>
          <input id="pc" type="password" required className="input" value={form.password_confirmation} onChange={set('password_confirmation')} /></div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Memproses…' : 'Daftar'}</button>
      </form>
      <p className="mt-4 text-sm text-muted">Sudah punya akun? <Link to="/login" className="text-brand underline">Masuk</Link></p>
    </div>
  )
}
