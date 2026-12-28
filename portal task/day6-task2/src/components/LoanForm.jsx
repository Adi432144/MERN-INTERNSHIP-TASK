import { useState } from 'react'
import { safeList } from '../utils/validation.js'

const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100'

export default function LoanForm({ books, members, onLoan }) {
  const [bookId, setBookId] = useState('')
  const [memberId, setMemberId] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const bookList = safeList(books)
  const memberList = safeList(members)

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    const result = await onLoan({ bookId: bookId === '' ? undefined : Number(bookId), memberId: memberId === '' ? undefined : Number(memberId) })
    setSaving(false)
    if (result?.error) return setError(result.error)
    setError('')
    setBookId('')
    setMemberId('')
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Lend a book</h2>
      <p className="mt-1 text-xs text-slate-500">Availability updates the moment a loan is created.</p>
      <form onSubmit={submit} noValidate className="mt-4 space-y-3">
        <div>
          <label htmlFor="loan-book" className="mb-1 block text-xs font-semibold text-slate-600">Book</label>
          <select id="loan-book" value={bookId} onChange={(event) => { setBookId(event.target.value); if (error) setError('') }} className={FIELD}>
            <option value="">Choose a book...</option>
            {bookList.map((book) => (
              <option key={book.id} value={book.id}>
                {String(book.title ?? 'Untitled')} ({Number(book.available) || 0} available)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="loan-member" className="mb-1 block text-xs font-semibold text-slate-600">Member</label>
          <select id="loan-member" value={memberId} onChange={(event) => { setMemberId(event.target.value); if (error) setError('') }} className={FIELD}>
            <option value="">Choose a member...</option>
            {memberList.map((member) => (
              <option key={member.id} value={member.id}>
                {String(member.name ?? 'Unnamed member')} {member.active ? '' : '(inactive)'}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:opacity-60"
        >
          {saving ? 'Creating loan...' : 'Create loan'}
        </button>
      </form>
    </section>
  )
}
