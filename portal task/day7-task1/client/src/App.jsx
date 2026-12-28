import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import { appConfig } from './config.js'
import AuthForm from './components/AuthForm.jsx'
import Dashboard from './components/Dashboard.jsx'

function AuthScreen() {
  return (
    <div className="grid min-h-screen bg-slate-100 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 px-12 py-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-400 text-xl font-black text-slate-950">S</span>
            <div>
              <p className="text-base font-bold tracking-tight">{appConfig.appName}</p>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-300 uppercase">Secure library desk</p>
            </div>
          </div>
          <h1 className="mt-20 max-w-lg text-4xl leading-tight font-bold tracking-tight xl:text-5xl">
            Every shelf, one <span className="text-teal-300">secure</span> desk.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-slate-300">
            Sign in with a signed JWT, keep the token out of JavaScript reach in an httpOnly cookie, and let Express guard every catalogue route.
          </p>
        </div>
        <ul className="relative space-y-3 text-sm text-slate-300">
          {[
            'httpOnly cookie session restored through React Context',
            'Role guard: readers browse, librarians manage titles',
            'All cookie, token and database settings live in env config',
          ].map((item) => (
            <li key={item} className="flex items-center gap-3">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-400/20 text-[10px] font-bold text-teal-300">✓</span>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex items-center justify-center p-5 sm:p-10">
        <AuthForm />
      </section>
    </div>
  )
}

function AppShell() {
  const { user, checking } = useAuth()

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-500 shadow-sm">
          Checking your session...
        </div>
      </div>
    )
  }

  return user ? <Dashboard /> : <AuthScreen />
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}
