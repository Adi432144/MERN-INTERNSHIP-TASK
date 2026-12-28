import { useState } from 'react'
import { CATEGORIES, parseCopies, validateBookInput } from '../utils/validation.js'

const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
const LABEL = 'mb-1 block text-xs font-semibold text-slate-600'
const EMPTY = { title: '', author: '', isbn: '', copies: '1', category: 'other', shelf: '' }

export default function BookForm({ shelves, onCreate }) {
  const [form, setForm] = useState(EMPTY)
  const [formError, setFormError] = useState('')

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (formError) setFormError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const { value, error } = validateBookInput({ ...form, copies: parseCopies(form.copies) })
    if (error) return setFormError(error)
    const result = await onCreate(value)
    if (result.error) return setFormError(result.error)
    setForm(EMPTY)
  }

  return (
    <section aria-label="Add a book" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Add a book</h2>
      <p className="mt-1 text-xs text-slate-500">Posted with a shelf reference; the listing refreshes in real time.</p>

      <form onSubmit={submit} noValidate className="mt-4 space-y-3">
        <div>
          <label htmlFor="book-title" className={LABEL}>Title</label>
          <input id="book-title" value={form.title} onChange={update('title')} placeholder="e.g. Cosmos" className={FIELD} />
        </div>
        <div>
          <label htmlFor="book-author" className={LABEL}>Author</label>
          <input id="book-author" value={form.author} onChange={update('author')} placeholder="e.g. Carl Sagan" className={FIELD} />
        </div>
        <div>
          <label htmlFor="book-isbn" className={LABEL}>ISBN</label>
          <input id="book-isbn" value={form.isbn} onChange={update('isbn')} placeholder="978-0-345-53943-4" className={FIELD} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="book-copies" className={LABEL}>Copies</label>
            <input id="book-copies" inputMode="numeric" value={form.copies} onChange={update('copies')} className={FIELD} />
          </div>
          <div>
            <label htmlFor="book-category" className={LABEL}>Category</label>
            <select id="book-category" value={form.category} onChange={update('category')} className={`${FIELD} capitalize`}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="book-shelf" className={LABEL}>Shelf</label>
          <select id="book-shelf" value={form.shelf} onChange={update('shelf')} className={FIELD}>
            <option value="">{shelves.length ? 'Select a shelf' : 'Add a shelf first'}</option>
            {shelves.map((shelf) => (
              <option key={shelf._id} value={shelf._id}>
                {shelf.name}
              </option>
            ))}
          </select>
        </div>
        {formError && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
            {formError}
          </p>
        )}
        <button
          type="submit"
          className="w-full rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
        >
          Add to catalogue
        </button>
      </form>
    </section>
  )
}
