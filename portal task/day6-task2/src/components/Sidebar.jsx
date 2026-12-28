const NAV = [
  { id: 'catalogue', label: 'Catalogue', icon: 'M4 5h16v14H4z M8 5v14' },
  { id: 'members', label: 'Members', icon: 'M12 12a4 4 0 100-8 4 4 0 000 8z M4 20c0-3 3.6-5 8-5s8 2 8 5' },
  { id: 'circulation', label: 'Circulation', icon: 'M5 12h14 M13 6l6 6-6 6' },
]

export default function Sidebar({ view, onViewChange, counts }) {
  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-950 text-slate-200 md:flex">
      <div className="flex items-center gap-3 px-5 py-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400 text-lg font-black text-slate-950">S</span>
        <div>
          <p className="text-base font-bold tracking-tight text-white">Shelfwise</p>
          <p className="text-[11px] font-medium tracking-widest text-teal-300 uppercase">Library desk</p>
        </div>
      </div>

      <nav aria-label="Dashboard views" className="mt-2 flex-1 space-y-1 px-3">
        {NAV.map((item) => {
          const active = view === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onViewChange(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active ? 'bg-teal-400/15 text-teal-200 ring-1 ring-teal-400/30' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
              }`}
            >
              <span className="flex items-center gap-3">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d={item.icon} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {item.label}
              </span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${active ? 'bg-teal-400/20 text-teal-200' : 'bg-white/5 text-slate-400'}`}>
                {counts[item.id]}
              </span>
            </button>
          )
        })}
      </nav>

      <div className="m-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
        <p className="text-xs font-semibold text-teal-300">Desk note</p>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">State lives in <code className="text-slate-200">App</code> and flows down to every view as props.</p>
      </div>
    </aside>
  )
}
