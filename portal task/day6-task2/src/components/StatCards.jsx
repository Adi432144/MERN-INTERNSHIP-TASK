import { loanStatus, safeList } from '../utils/validation.js'

const TONES = {
  teal: 'bg-teal-50 text-teal-700 ring-teal-600/15',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/15',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  rose: 'bg-rose-50 text-rose-700 ring-rose-600/15',
}

export default function StatCards({ books, members, loans }) {
  const safeBooks = safeList(books)
  const safeMembers = safeList(members)
  const safeLoans = safeList(loans)

  const totalCopies = safeBooks.reduce((sum, book) => sum + (Number(book.copies) || 0), 0)
  const availableCopies = safeBooks.reduce((sum, book) => sum + (Number(book.available) || 0), 0)
  const onLoan = Math.max(0, totalCopies - availableCopies)
  const overdue = safeLoans.filter((loan) => loanStatus(loan) === 'overdue').length
  const activeMembers = safeMembers.filter((member) => member.active).length

  const cards = [
    { label: 'Titles catalogued', value: safeBooks.length, hint: `${totalCopies} copies total`, tone: 'teal' },
    { label: 'Copies on shelf', value: availableCopies, hint: `${onLoan} currently on loan`, tone: 'indigo' },
    { label: 'Overdue loans', value: overdue, hint: overdue ? 'Needs follow-up' : 'Nothing overdue', tone: overdue ? 'rose' : 'teal' },
    { label: 'Active members', value: activeMembers, hint: `${safeMembers.length} registered`, tone: 'amber' },
  ]

  return (
    <section aria-label="Library summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{card.label}</p>
          <div className="mt-2 flex items-end justify-between gap-2">
            <p className="text-3xl font-bold tracking-tight text-slate-900">{card.value}</p>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${TONES[card.tone]}`}>{card.hint}</span>
          </div>
        </article>
      ))}
    </section>
  )
}
