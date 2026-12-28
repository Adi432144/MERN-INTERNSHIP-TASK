import { loanStatus, safeList } from '../utils/validation.js'

const BADGE = {
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  overdue: 'bg-rose-50 text-rose-700 ring-rose-600/15',
  returned: 'bg-slate-100 text-slate-600 ring-slate-500/15',
}

const formatDate = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function LoanList({ loans, books, members, onReturn }) {
  const list = safeList(loans)
  const bookList = safeList(books)
  const memberList = safeList(members)

  if (list.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">
        No loans yet. Lend a book to see it here.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">Loan register</h2>
        <span className="text-xs font-medium text-slate-500">{list.length} records</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-[11px] tracking-wider text-slate-500 uppercase">
            <tr>
              <th className="px-5 py-3 font-semibold">Book</th>
              <th className="px-5 py-3 font-semibold">Member</th>
              <th className="px-5 py-3 font-semibold">Due</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((loan) => {
              const book = bookList.find((item) => item.id === loan.bookId)
              const member = memberList.find((item) => item.id === loan.memberId)
              const status = loanStatus(loan)
              return (
                <tr key={loan.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{String(book?.title ?? 'Unknown book')}</td>
                  <td className="px-5 py-3.5 text-slate-600">{String(member?.name ?? 'Unknown member')}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(loan.dueDate)}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${BADGE[status]}`}>{status}</span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {status === 'returned' ? (
                      <span className="text-xs text-slate-400">Checked in</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onReturn(loan.id)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-teal-500 hover:text-teal-700"
                      >
                        Return
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
