import { appConfig } from '../config.js'
import { useLibrary } from '../context/LibraryContext.jsx'

export default function Header() {
  const { health } = useLibrary()
  const policy = health.data?.policy

  let pill = 'Checking API...'
  if (!health.loading && health.error) {
    pill = 'API unreachable'
  } else if (health.loaded && policy) {
    pill = `API online · ${policy.borrowDays}-day loans · $${Number(policy.finePerDay).toFixed(2)}/day overdue`
  } else if (health.loaded) {
    pill = 'API online'
  }

  const offline = !health.loading && Boolean(health.error)

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-base font-black text-teal-300">
            S
          </span>
          <div>
            <p className="text-sm font-bold tracking-tight text-slate-900">{appConfig.appName}</p>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-teal-600 uppercase">Context + hook sync</p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
            offline ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-teal-200 bg-teal-50 text-teal-700'
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${offline ? 'bg-rose-500' : 'bg-teal-500'}`} />
          {pill}
        </span>
      </div>
    </header>
  )
}
