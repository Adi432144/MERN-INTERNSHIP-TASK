import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'

export default function AuthForm() {
  const { login, register } = useAuth()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isRegister = mode === 'register'

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (error) setError('')
  }

  const submit = async (e) => {
    e.preventDefault()
    const name = form.name.trim()
    const email = form.email.trim()
    if (isRegister && name.length < 2) return setError('Name must be at least 2 characters')
    if (!email) return setError('Email is required')
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Email is invalid')
    if (form.password.length < 6) return setError('Password must be at least 6 characters')

    setBusy(true)
    setError('')
    try {
      if (isRegister) await register({ name, email, password: form.password })
      else await login({ email, password: form.password })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <h1>{isRegister ? 'Register' : 'Login'}</h1>
      {isRegister && <input name="name" placeholder="Name" value={form.name} onChange={change} />}
      <input name="email" placeholder="Email" value={form.email} onChange={change} />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} />
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Please wait...' : isRegister ? 'Register' : 'Login'}</button>
      <button
        type="button"
        onClick={() => {
          setMode(isRegister ? 'login' : 'register')
          setError('')
        }}
      >
        {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
      </button>
    </form>
  )
}
