import { useState } from 'react'
import { useLibrary } from '../context/LibraryContext.jsx'
import { formatDate } from '../utils/validation.js'

const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
const LABEL = 'mb-1 block text-xs font-semibold text-slate-600'
const EMPTY_FORM = { bookId: '', memberId: '' }

export default function LoanForm() {
  const { books, members, actions } = useLibrary()
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  const availableBooks = books.data.filter((book) => (Number(book.availableCopies) || 0) > 0)
  const activeMembers = members.data.filter((member) => member.active)

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (formError) setFormError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    setNotice('')
    setSaving(true)
    setFormError('')
    const result = await actions.issueLoan(form)
    setSaving(false)
    if (result.error) return setFormError(result.error)

    setForm(EMPTY_FORM)
    const due = result.loan?.dueDate ? ` — due ${formatDate(result.loan.dueDate)}` : ''
    setNotice(`Loan issued${due}.`)
  }

  return (
    <section aria-label="Issue a loan" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Issue a loan</h2>
      <p className="mt-1 text-xs text-slate-500">
        Posts to <code>POST /api/loans</code>, then both the loans and books hooks resync.
      </p>

      <form onSubmit={submit} noValidate className="mt-4 space-y-3">
        <div>
          <label htmlFor="loan-book" className={LABEL}>
            Book
          </label>
          <select id="loan-book" value={form.bookId} onChange={update('bookId')} disabled={saving} className={FIELD}>
            <option value="">{books.loaded ? 'Select a book' : 'Loading books...'}</option>
            {availableBooks.map((book) => (
              <option key={book.id} value={book.id}>
                {book.title} ({book.availableCopies} left)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="loan-member" className={LABEL}>
            Member
          </label>
          <select id="loan-member" value={form.memberId} onChange={update('memberId')} disabled={saving} className={FIELD}>
            <option value="">{members.loaded ? 'Select a member' : 'Loading members...'}</option>
            {activeMembers.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} · {member.tier}
              </option>
            ))}
          </select>
        </div>

        <p className="text-[11px] leading-relaxed text-slate-400">
          Only active members and titles currently in view with copies on shelf are listed.
        </p>

        {formError && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
            {formError}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:opacity-60"
        >
          {saving ? 'Issuing...' : 'Issue loan'}
        </button>
      </form>
    </section>
  )
}
