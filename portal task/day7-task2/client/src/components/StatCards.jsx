import { useLibrary } from '../context/LibraryContext.jsx'

export default function StatCards() {
  const { books, members, loans } = useLibrary()

  const bookList = books.data
  const memberList = members.data
  const loanList = loans.data

  const totalCopies = bookList.reduce((sum, book) => sum + (Number(book.copies) || 0), 0)
  const availableCopies = bookList.reduce((sum, book) => sum + (Number(book.availableCopies) || 0), 0)
  const activeMembers = memberList.filter((member) => member.active).length
  const openLoans = loanList.filter((loan) => loan.status !== 'returned').length
  const overdue = loanList.filter((loan) => loan.status === 'overdue').length

  const cards = [
    {
      label: 'Titles in view',
      value: books.loaded ? bookList.length : '—',
      hint: books.loaded ? `${totalCopies} copies across the shelf` : 'Waiting for catalogue',
      tone: 'text-slate-900',
    },
    {
      label: 'Copies available',
      value: books.loaded ? availableCopies : '—',
      hint: 'Ready to lend right now',
      tone: 'text-teal-600',
    },
    {
      label: 'Active members',
      value: members.loaded ? activeMembers : '—',
      hint: members.loaded ? `${memberList.length} registered` : 'Waiting for members',
      tone: 'text-slate-900',
    },
    {
      label: 'Overdue loans',
      value: loans.loaded ? overdue : '—',
      hint: loans.loaded ? `${openLoans} loans open` : 'Waiting for loans',
      tone: loans.loaded && overdue > 0 ? 'text-rose-600' : 'text-slate-900',
    },
  ]

  return (
    <section aria-label="Library summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article key={card.label} className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{card.label}</p>
          <p className={`mt-1 text-3xl font-bold tracking-tight ${card.tone}`}>{card.value}</p>
          <p className="mt-1 text-xs text-slate-500">{card.hint}</p>
        </article>
      ))}
    </section>
  )
}
