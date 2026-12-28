const COPY = {
  catalogue: {
    eyebrow: 'Collection overview',
    title: 'Library catalogue',
    subtitle: 'Track every title, its copies and shelf availability.',
  },
  members: {
    eyebrow: 'Reader relations',
    title: 'Members',
    subtitle: 'Membership tiers, contact details and open loans.',
  },
  circulation: {
    eyebrow: 'Front desk',
    title: 'Loans & returns',
    subtitle: 'Lend available copies and check overdue items back in.',
  },
}

export default function Topbar({ view, search, onSearch }) {
  const copy = COPY[view] || COPY.catalogue
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5 lg:px-8">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-teal-600 uppercase">{copy.eyebrow}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{copy.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{copy.subtitle}</p>
        </div>
        {view === 'catalogue' && (
          <label className="relative block w-full max-w-xs">
            <span className="sr-only">Search catalogue</span>
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4-4" strokeLinecap="round" />
            </svg>
            <input
              aria-label="Search catalogue"
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Search title, author or ISBN..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
            />
          </label>
        )}
      </div>
    </header>
  )
}
