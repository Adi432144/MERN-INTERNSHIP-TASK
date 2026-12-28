import { useState } from 'react'
import { useLibrary } from '../context/LibraryContext.jsx'
import { formatDate, formatMoney } from '../utils/validation.js'

const STATUS_STYLES = {
  active: 'bg-teal-50 text-teal-700 ring-teal-600/15',
  overdue: 'bg-rose-50 text-rose-700 ring-rose-600/15',
  returned: 'bg-slate-100 text-slate-600 ring-slate-500/15',
}

const TABS = [
  ['', 'All'],
  ['active', 'Active'],
  ['overdue', 'Overdue'],
  ['returned', 'Returned'],
]

export default function LoansPanel() {
  const { loans, loanStatus, setLoanStatus, actions } = useLibrary()
  const [returningId, setReturningId] = useState(null)
  const [actionError, setActionError] = useState('')

  const visible = loanStatus ? loans.data.filter((loan) => loan.status === loanStatus) : loans.data
  const syncing = loans.loading && loans.loaded

  const handleReturn = async (id) => {
    setReturningId(id)
    setActionError('')
    const result = await actions.returnLoan(id)
    if (result.error) setActionError(result.error)
    setReturningId(null)
  }

  return (
    <section aria-label="Loans & returns" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900">Loans &amp; returns</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Decorated by <code>GET /api/loans</code>; returning a title calls <code>PATCH /api/loans/:id/return</code>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          {TABS.map(([value, label]) => (
            <button
              key={value || 'all'}
              type="button"
              aria-pressed={loanStatus === value}
              onClick={() => setLoanStatus(value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                loanStatus === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
          {syncing && <span className="animate-pulse px-2 text-[11px] font-semibold text-teal-600">Syncing...</span>}
        </div>
      </div>

      {actionError && (
        <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {actionError}
        </p>
      )}

      {loans.error && loans.loaded && (
        <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{loans.error}</span>
          <button type="button" onClick={loans.reload} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500">
            Retry
          </button>
        </div>
      )}

      {loans.loading && !loans.loaded ? (
        <div className="px-4 py-12 text-center">
          <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-teal-500" />
          <p className="text-sm font-medium text-slate-500">Loading loans...</p>
        </div>
      ) : loans.error && !loans.loaded ? (
        <div role="alert" className="px-4 py-10 text-center">
          <p className="text-sm font-semibold text-rose-700">{loans.error}</p>
          <button type="button" onClick={loans.reload} className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700">
            Retry
          </button>
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center">
          <p className="text-sm font-semibold text-slate-700">
            {loanStatus ? 'No loans match this filter' : 'No loans recorded yet'}
          </p>
          {loanStatus && (
            <button
              type="button"
              onClick={() => setLoanStatus('')}
              className="mt-3 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700"
            >
              Show all loans
            </button>
          )}
        </div>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((loan, index) => {
            const overdueDays = Number(loan.overdueDays) || 0
            const returned = loan.status === 'returned'
            return (
              <article key={loan.id ?? `${loan.bookId}-${loan.memberId}-${index}`} className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-900">{loan.book?.title || 'Unknown book'}</h3>
                    <p className="mt-0.5 truncate text-xs text-slate-500">{loan.book?.author || 'Unknown author'}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ring-1 ${STATUS_STYLES[loan.status] || STATUS_STYLES.returned}`}>
                    {loan.status || 'unknown'}
                  </span>
                </div>

                <p className="mt-3 truncate text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">{loan.member?.name || 'Unknown member'}</span>
                  {loan.member?.email ? ` · ${loan.member.email}` : ''}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {returned ? `Returned ${formatDate(loan.returnedAt)}` : `Due ${formatDate(loan.dueDate)}`}
                </p>

                {!returned && overdueDays > 0 && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">
                    {overdueDays} {overdueDays === 1 ? 'day' : 'days'} overdue · Fine {formatMoney(loan.fine)}
                  </p>
                )}

                {!returned && (
                  <button
                    type="button"
                    onClick={() => handleReturn(loan.id)}
                    disabled={returningId === loan.id}
                    className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-700 disabled:opacity-50"
                  >
                    {returningId === loan.id ? 'Returning...' : 'Return'}
                  </button>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
