import { useCallback, useEffect, useRef, useState } from 'react'
import * as api from '../api.js'
import { errorMessage } from '../axios.js'
import { CATEGORIES, validateBookInput } from '../bookValidation.js'

const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
const EMPTY_FORM = { title: '', author: '', isbn: '', copies: '1', category: 'other' }

const BADGE = {
  fiction: 'bg-violet-50 text-violet-700 ring-violet-600/15',
  'non-fiction': 'bg-teal-50 text-teal-700 ring-teal-600/15',
  science: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  history: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  other: 'bg-slate-100 text-slate-600 ring-slate-500/15',
}

export default function BookPanel({ isLibrarian }) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const latest = useRef(0)

  const load = useCallback(async () => {
    const id = ++latest.current
    setLoading(true)
    setError('')
    try {
      const data = await api.getBooks()
      if (id === latest.current) setBooks(Array.isArray(data) ? data : [])
    } catch (err) {
      if (id === latest.current) setError(errorMessage(err, 'Could not load the protected catalogue'))
    } finally {
      if (id === latest.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (formError) setFormError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const raw = form.copies.trim()
    const copies = raw === '' ? undefined : /^\d+$/.test(raw) ? Number(raw) : raw
    const validation = validateBookInput({ ...form, copies })
    if (validation.error) return setFormError(validation.error)

    setSaving(true)
    setFormError('')
    try {
      const book = await api.addBook(validation.value)
      setBooks((prev) => [book, ...prev])
      setForm(EMPTY_FORM)
    } catch (err) {
      setFormError(errorMessage(err, 'Could not add the book'))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (id) => {
    setDeletingId(id)
    setError('')
    try {
      await api.deleteBook(id)
      setBooks((prev) => prev.filter((book) => book.id !== id))
    } catch (err) {
      setError(errorMessage(err, 'Could not remove the book'))
    } finally {
      setDeletingId(null)
    }
  }

  const totalCopies = books.reduce((sum, book) => sum + (Number(book.copies) || 0), 0)
  const availableCopies = books.reduce((sum, book) => sum + (Number(book.availableCopies) || 0), 0)

  return (
    <div className="space-y-5">
      <section aria-label="Catalogue summary" className="grid gap-4 sm:grid-cols-3">
        {[
          ['Titles in catalogue', books.length, 'text-slate-900'],
          ['Total copies', totalCopies, 'text-slate-900'],
          ['Available to borrow', availableCopies, 'text-teal-600'],
        ].map(([label, value, tone]) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</p>
            <p className={`mt-1 text-3xl font-bold tracking-tight ${tone}`}>{loading ? '—' : value}</p>
          </div>
        ))}
      </section>

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{error}</span>
          <button type="button" onClick={load} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500">
            Retry
          </button>
        </div>
      )}

      <div className={`grid items-start gap-6 ${isLibrarian ? 'xl:grid-cols-[minmax(0,1fr)_340px]' : ''}`}>
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Protected catalogue</h2>
              <p className="text-xs text-slate-500">Loaded from <code>GET /api/books</code> with the session cookie attached.</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${isLibrarian ? 'bg-teal-50 text-teal-700 ring-teal-600/15' : 'bg-slate-100 text-slate-600 ring-slate-500/15'}`}>
              {isLibrarian ? 'Librarian access' : 'Read-only access'}
            </span>
          </div>

          {loading ? (
            <div className="px-6 py-16 text-center text-sm text-slate-500">Loading protected catalogue...</div>
          ) : books.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="text-sm font-semibold text-slate-700">No books in the catalogue yet</p>
              <p className="mt-1 text-sm text-slate-500">
                {isLibrarian ? 'Add the first title using the form.' : 'A librarian has not added any titles yet.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-[11px] tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Book</th>
                    <th className="px-5 py-3 font-semibold">ISBN</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Availability</th>
                    {isLibrarian && <th className="px-5 py-3 text-right font-semibold">Action</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {books.map((book) => {
                    const available = Number(book.availableCopies) || 0
                    return (
                      <tr key={book.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">{book.title}</p>
                          <p className="text-xs text-slate-500">{book.author}</p>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{book.isbn}</td>
                        <td className="px-5 py-3.5">
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${BADGE[book.category] || BADGE.other}`}>
                            {book.category}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`text-xs font-semibold ${available > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                            {available} of {book.copies} available
                          </span>
                        </td>
                        {isLibrarian && (
                          <td className="px-5 py-3.5 text-right">
                            <button
                              type="button"
                              disabled={deletingId === book.id}
                              onClick={() => remove(book.id)}
                              className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-rose-300 hover:text-rose-700 disabled:opacity-50"
                            >
                              {deletingId === book.id ? 'Removing...' : 'Remove'}
                            </button>
                          </td>
                        )}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {isLibrarian && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Add a book</h2>
            <p className="mt-1 text-xs text-slate-500">Only librarian sessions can call <code>POST /api/books</code>.</p>
            <form onSubmit={submit} noValidate className="mt-4 space-y-3">
              <div>
                <label htmlFor="book-title" className="mb-1 block text-xs font-semibold text-slate-600">Title</label>
                <input id="book-title" value={form.title} onChange={update('title')} placeholder="e.g. Refactoring" className={FIELD} />
              </div>
              <div>
                <label htmlFor="book-author" className="mb-1 block text-xs font-semibold text-slate-600">Author</label>
                <input id="book-author" value={form.author} onChange={update('author')} placeholder="e.g. Martin Fowler" className={FIELD} />
              </div>
              <div>
                <label htmlFor="book-isbn" className="mb-1 block text-xs font-semibold text-slate-600">ISBN</label>
                <input id="book-isbn" value={form.isbn} onChange={update('isbn')} placeholder="978-0-13-475759-9" className={FIELD} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="book-copies" className="mb-1 block text-xs font-semibold text-slate-600">Copies</label>
                  <input id="book-copies" inputMode="numeric" value={form.copies} onChange={update('copies')} className={FIELD} />
                </div>
                <div>
                  <label htmlFor="book-category" className="mb-1 block text-xs font-semibold text-slate-600">Category</label>
                  <select id="book-category" value={form.category} onChange={update('category')} className={FIELD}>
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category[0].toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {formError && (
                <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
                  {formError}
                </p>
              )}
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-lg bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:opacity-60"
              >
                {saving ? 'Adding...' : 'Add to catalogue'}
              </button>
            </form>
          </section>
        )}
      </div>
    </div>
  )
}
