import { useState } from 'react'
import { useLibrary } from '../context/LibraryContext.jsx'
import { CATEGORIES, parseCopies, validateBookInput } from '../utils/validation.js'

const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
const LABEL = 'mb-1 block text-xs font-semibold text-slate-600'
const EMPTY_FORM = { title: '', author: '', isbn: '', copies: '1', category: 'other' }

export default function BookForm() {
  const { actions } = useLibrary()
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (formError) setFormError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    setNotice('')
    const { value, error } = validateBookInput({ ...form, copies: parseCopies(form.copies) })
    if (error) return setFormError(error)

    setSaving(true)
    setFormError('')
    const result = await actions.addBook(value)
    setSaving(false)
    if (result.error) return setFormError(result.error)

    setForm(EMPTY_FORM)
    setNotice(`Added “${result.book?.title || value.title}” to the catalogue.`)
  }

  return (
    <section aria-label="Add a book" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Add a book</h2>
      <p className="mt-1 text-xs text-slate-500">
        Calls <code>POST /api/books</code>, then reloads the catalogue through the shared hook.
      </p>

      <form onSubmit={submit} noValidate className="mt-4 space-y-3">
        <div>
          <label htmlFor="book-title" className={LABEL}>
            Title
          </label>
          <input id="book-title" value={form.title} onChange={update('title')} placeholder="e.g. Refactoring" className={FIELD} />
        </div>
        <div>
          <label htmlFor="book-author" className={LABEL}>
            Author
          </label>
          <input id="book-author" value={form.author} onChange={update('author')} placeholder="e.g. Martin Fowler" className={FIELD} />
        </div>
        <div>
          <label htmlFor="book-isbn" className={LABEL}>
            ISBN
          </label>
          <input id="book-isbn" value={form.isbn} onChange={update('isbn')} placeholder="978-0-13-475759-9" className={FIELD} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="book-copies" className={LABEL}>
              Copies
            </label>
            <input id="book-copies" inputMode="numeric" value={form.copies} onChange={update('copies')} className={FIELD} />
          </div>
          <div>
            <label htmlFor="book-category" className={LABEL}>
              Category
            </label>
            <select id="book-category" value={form.category} onChange={update('category')} className={`${FIELD} capitalize`}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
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
        {notice && (
          <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-60"
        >
          {saving ? 'Adding...' : 'Add to catalogue'}
        </button>
      </form>
    </section>
  )
}
