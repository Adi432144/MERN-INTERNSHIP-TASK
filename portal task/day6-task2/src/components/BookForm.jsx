import { useState } from 'react'
import { CATEGORIES } from '../utils/validation.js'

const EMPTY = { title: '', author: '', isbn: '', copies: '1', category: 'other' }
const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100'

export default function BookForm({ onAdd }) {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (error) setError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const raw = form.copies.trim()
    const copies = raw === '' ? undefined : /^\d+$/.test(raw) ? Number(raw) : raw
    setSaving(true)
    const result = await onAdd({ ...form, copies })
    setSaving(false)
    if (result?.error) return setError(result.error)
    setError('')
    setForm(EMPTY)
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Add a book</h2>
      <p className="mt-1 text-xs text-slate-500">New titles appear immediately with all copies available.</p>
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
        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
            {error}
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
