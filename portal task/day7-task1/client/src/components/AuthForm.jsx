import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { errorMessage } from '../axios.js'
import { appConfig } from '../config.js'

const FIELD =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
const EMPTY = { name: '', email: '', password: '', role: 'reader' }

function validate(mode, form) {
  if (mode === 'register') {
    const name = form.name.trim()
    if (!name) return 'Name is required'
    if (name.length < 2) return 'Name must be at least 2 characters'
    if (name.length > 80) return 'Name must be 80 characters or fewer'
  }
  const email = form.email.trim()
  if (!email) return 'Email is required'
  if (!/^\S+@\S+\.\S+$/.test(email)) return 'Email is invalid'
  if (!form.password) return 'Password is required'
  if (form.password.length < 6) return 'Password must be at least 6 characters'
  if (form.password.length > 72) return 'Password must be 72 characters or fewer'
  return ''
}

export default function AuthForm() {
  const { login, register } = useAuth()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (error) setError('')
  }

  const switchMode = (next) => {
    setMode(next)
    setError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const message = validate(mode, form)
    if (message) return setError(message)

    setSubmitting(true)
    setError('')
    try {
      if (mode === 'login') {
        await login({ email: form.email.trim(), password: form.password })
      } else {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
        })
      }
    } catch (err) {
      setError(errorMessage(err, mode === 'login' ? 'Could not sign in' : 'Could not create the account'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl shadow-slate-900/5 sm:p-8">
      <p className="text-[11px] font-bold tracking-[0.2em] text-teal-600 uppercase">{appConfig.appName}</p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        {mode === 'login' ? 'Welcome back' : 'Join the library desk'}
      </h2>
      <p className="mt-1.5 text-sm text-slate-500">
        {mode === 'login'
          ? 'Sign in to open the protected catalogue.'
          : 'Create an account to explore the JWT-guarded workspace.'}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {[
          ['login', 'Sign in'],
          ['register', 'Register'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => switchMode(value)}
            aria-pressed={mode === value}
            className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
              mode === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={submit} noValidate className="mt-5 space-y-4">
        {mode === 'register' && (
          <div>
            <label htmlFor="auth-name" className="mb-1 block text-xs font-semibold text-slate-600">
              Full name
            </label>
            <input id="auth-name" autoComplete="name" value={form.name} onChange={update('name')} placeholder="Ayesha Khan" className={FIELD} />
          </div>
        )}
        <div>
          <label htmlFor="auth-email" className="mb-1 block text-xs font-semibold text-slate-600">
            Email
          </label>
          <input id="auth-email" type="email" autoComplete="email" value={form.email} onChange={update('email')} placeholder="you@example.com" className={FIELD} />
        </div>
        <div>
          <label htmlFor="auth-password" className="mb-1 block text-xs font-semibold text-slate-600">
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={form.password}
            onChange={update('password')}
            placeholder="At least 6 characters"
            className={FIELD}
          />
        </div>
        {mode === 'register' && (
          <div>
            <label htmlFor="auth-role" className="mb-1 block text-xs font-semibold text-slate-600">
              Role
            </label>
            <select id="auth-role" value={form.role} onChange={update('role')} className={FIELD}>
              <option value="reader">Reader — browse the catalogue</option>
              <option value="librarian">Librarian — add and remove books</option>
            </select>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
        >
          {submitting ? 'Please wait...' : mode === 'login' ? 'Sign in to library' : 'Create my account'}
        </button>
      </form>

      <p className="mt-5 text-center text-xs leading-relaxed text-slate-400">
        Sessions use a signed JWT in an <span className="font-semibold text-slate-500">httpOnly cookie</span>.
      </p>
    </section>
  )
}
