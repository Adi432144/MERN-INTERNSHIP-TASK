import { safeList, loanStatus } from '../utils/validation.js'

const TIER = {
  premium: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  student: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  basic: 'bg-slate-100 text-slate-600 ring-slate-500/15',
}

export default function MemberGrid({ members, loans }) {
  const list = safeList(members)
  const safeLoans = safeList(loans)

  if (list.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">
        No members are registered yet.
      </div>
    )
  }

  return (
    <section aria-label="Members" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {list.map((member) => {
        const openLoans = safeLoans.filter((loan) => loan.memberId === member.id && loanStatus(loan) !== 'returned').length
        const initials = String(member.name ?? '?')
          .split(/\s+/)
          .filter(Boolean)
          .map((part) => part[0])
          .join('')
          .slice(0, 2)
          .toUpperCase()
        return (
          <article key={member.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">{initials}</span>
                <div>
                  <h2 className="font-semibold text-slate-900">{String(member.name ?? 'Unnamed member')}</h2>
                  <p className="text-xs text-slate-500">{String(member.email ?? 'No email')}</p>
                </div>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${TIER[member.tier] || TIER.basic}`}>
                {String(member.tier ?? 'basic')}
              </span>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">Status</dt>
                <dd className={`mt-1 font-semibold ${member.active ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {member.active ? 'Active' : 'Inactive'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Open loans</dt>
                <dd className="mt-1 font-semibold text-slate-900">{openLoans}</dd>
              </div>
            </dl>
          </article>
        )
      })}
    </section>
  )
}
