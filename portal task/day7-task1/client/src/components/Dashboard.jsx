import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { appConfig } from '../config.js'
import BookPanel from './BookPanel.jsx'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [loggingOut, setLoggingOut] = useState(false)
  const isLibrarian = user.role === 'librarian'

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-lg font-black text-teal-300">S</span>
            <div>
              <p className="text-sm font-bold tracking-tight text-slate-900">{appConfig.appName}</p>
              <p className="text-[11px] font-semibold tracking-widest text-teal-600 uppercase">JWT protected workspace</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pr-3 pl-1">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-500 text-xs font-bold text-white">
                {user.initials || user.name?.slice(0, 1)}
              </span>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-slate-900">{user.name}</p>
                <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">{user.role}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-rose-300 hover:text-rose-700 disabled:opacity-60"
            >
              {loggingOut ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-teal-600 uppercase">Session verified</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {user.name.split(' ')[0]}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Your identity was restored from the httpOnly JWT cookie via <code>GET /api/auth/me</code>.
            </p>
          </div>
          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
            isLibrarian ? 'border-teal-200 bg-teal-50 text-teal-700' : 'border-slate-200 bg-white text-slate-600'
          }`}>
            <span className={`h-2 w-2 rounded-full ${isLibrarian ? 'bg-teal-500' : 'bg-slate-400'}`} />
            {isLibrarian ? 'Librarian permissions active' : 'Reader permissions'}
          </span>
        </section>

        {!isLibrarian && (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            You are signed in as a reader. The catalogue is visible, but add/remove actions require a librarian account.
          </p>
        )}

        <BookPanel isLibrarian={isLibrarian} />
      </main>
    </div>
  )
}
