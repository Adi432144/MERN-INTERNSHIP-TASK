import { useState } from 'react'

const CATEGORIES = ['fiction', 'non-fiction', 'science', 'history', 'other']
const EMPTY = { title: '', author: '', copies: '1', category: 'other' }

export default function BookForm({ onAdd }) {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    const title = form.title.trim()
    const author = form.author.trim()
    const copiesRaw = form.copies.trim()

    let message = ''
    if (!title) message = 'Title is required'
    else if (title.length < 2) message = 'Title must be at least 2 characters'
    else if (title.length > 120) message = 'Title must be 120 characters or fewer'
    else if (!author) message = 'Author is required'
    else if (author.length < 2) message = 'Author must be at least 2 characters'
    else if (author.length > 80) message = 'Author must be 80 characters or fewer'
    else if (copiesRaw !== '' && (!/^\d+$/.test(copiesRaw) || Number(copiesRaw) > 500)) {
      message = 'Copies must be a whole number between 0 and 500'
    }
    if (message) return setError(message)

    setSaving(true)
    setError('')
    try {
      await onAdd({ title, author, copies: copiesRaw === '' ? 1 : Number(copiesRaw), category: form.category })
      setForm(EMPTY)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const field =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100'

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold tracking-wide text-slate-900 uppercase">Add a book</h2>
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label htmlFor="book-title" className="mb-1 block text-xs font-medium text-slate-600">
            Title
          </label>
          <input id="book-title" value={form.title} onChange={update('title')} placeholder="e.g. Refactoring" className={field} />
        </div>
        <div>
          <label htmlFor="book-author" className="mb-1 block text-xs font-medium text-slate-600">
            Author
          </label>
          <input id="book-author" value={form.author} onChange={update('author')} placeholder="e.g. Martin Fowler" className={field} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="book-copies" className="mb-1 block text-xs font-medium text-slate-600">
              Copies
            </label>
            <input id="book-copies" inputMode="numeric" value={form.copies} onChange={update('copies')} className={field} />
          </div>
          <div>
            <label htmlFor="book-category" className="mb-1 block text-xs font-medium text-slate-600">
              Category
            </label>
            <select id="book-category" value={form.category} onChange={update('category')} className={field}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category[0].toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
        >
          {saving ? 'Adding...' : 'Add book'}
        </button>
      </form>
    </section>
  )
}
