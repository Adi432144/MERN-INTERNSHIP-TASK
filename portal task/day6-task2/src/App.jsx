import { useState } from 'react'
import { seedBooks, seedLoans, seedMembers } from './data/seed.js'
import { validateBookInput, validateLoanInput } from './utils/validation.js'
import Sidebar from './components/Sidebar.jsx'
import Topbar from './components/Topbar.jsx'
import StatCards from './components/StatCards.jsx'
import BookTable from './components/BookTable.jsx'
import BookForm from './components/BookForm.jsx'
import MemberGrid from './components/MemberGrid.jsx'
import LoanForm from './components/LoanForm.jsx'
import LoanList from './components/LoanList.jsx'

const nextId = (items) => items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1

export default function App() {
  const [books, setBooks] = useState(seedBooks)
  const [members] = useState(seedMembers)
  const [loans, setLoans] = useState(seedLoans)
  const [view, setView] = useState('catalogue')
  const [search, setSearch] = useState('')

  const addBook = (input) => {
    const { value, error } = validateBookInput(input)
    if (error) return { error }
    if (books.some((book) => book.isbn === value.isbn)) {
      return { error: 'A book with this ISBN already exists' }
    }
    const book = { id: nextId(books), ...value, available: value.copies }
    setBooks((prev) => [book, ...prev])
    return { ok: true }
  }

  const createLoan = (input) => {
    const { value, error } = validateLoanInput(input, books, members, loans)
    if (error) return { error }
    const loan = {
      id: nextId(loans),
      bookId: value.bookId,
      memberId: value.memberId,
      borrowedAt: new Date().toISOString(),
      dueDate: new Date(Date.now() + 14 * 86400000).toISOString(),
      returnedAt: null,
    }
    setLoans((prev) => [loan, ...prev])
    setBooks((prev) => prev.map((book) => (book.id === value.bookId ? { ...book, available: Math.max(0, book.available - 1) } : book)))
    return { ok: true }
  }

  const returnLoan = (loanId) => {
    const loan = loans.find((item) => item.id === loanId)
    if (!loan || loan.returnedAt) return
    setLoans((prev) => prev.map((item) => (item.id === loanId ? { ...item, returnedAt: new Date().toISOString() } : item)))
    setBooks((prev) =>
      prev.map((book) =>
        book.id === loan.bookId ? { ...book, available: Math.min(book.copies, book.available + 1) } : book
      )
    )
  }

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-900">
      <Sidebar
        view={view}
        onViewChange={setView}
        counts={{ catalogue: books.length, members: members.length, circulation: loans.length }}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar view={view} search={search} onSearch={setSearch} />
        <main className="flex-1 space-y-6 p-6 lg:p-8">
          <StatCards books={books} members={members} loans={loans} />

          {view === 'catalogue' && (
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
              <BookTable books={books} search={search} />
              <BookForm onAdd={addBook} />
            </div>
          )}

          {view === 'members' && <MemberGrid members={members} loans={loans} />}

          {view === 'circulation' && (
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
              <LoanList loans={loans} books={books} members={members} onReturn={returnLoan} />
              <LoanForm books={books} members={members} onLoan={createLoan} />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
