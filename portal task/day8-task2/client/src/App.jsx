import { useEffect, useState } from 'react'
import { appConfig } from './config.js'
import { createBook, errorMessage, getBooks, getHealth } from './api.js'

const CATEGORIES = ['fiction', 'non-fiction', 'science', 'history', 'other']
const EMPTY = { title: '', author: '', isbn: '', copies: '1', category: 'other' }
const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100'

const BADGE = {
  fiction: 'bg-violet-50 text-violet-700 ring-violet-600/15',
  'non-fiction': 'bg-teal-50 text-teal-700 ring-teal-600/15',
  science: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  history: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  other: 'bg-slate-100 text-slate-600 ring-slate-500/15',
}

function validate(form) {
  const title = form.title.trim()
  const author = form.author.trim()
  const isbn = form.isbn.trim()
  if (!title) return 'Title is required'
  if (title.length < 2) return 'Title must be at least 2 characters'
  if (title.length > 120) return 'Title must be 120 characters or fewer'
  if (!author) return 'Author is required'
  if (author.length < 2) return 'Author must be at least 2 characters'
  if (!isbn) return 'ISBN is required'
  if (!/^[0-9Xx\s-]{10,17}$/.test(isbn)) return 'ISBN must be 10-17 characters using digits, X, hyphens or spaces'
  const raw = String(form.copies).trim()
  if (raw && !/^\d+$/.test(raw)) return 'Copies must be a whole number'
  const copies = raw === '' ? 1 : Number(raw)
  if (copies < 0 || copies > 500) return 'Copies must be between 0 and 500'
  return ''
}

export default function App() {
  const [books, setBooks] = useState([])
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(EMPTY)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = async (query = search) => {
    setLoading(true)
    setError('')
    try {
      const [healthData, booksData] = await Promise.all([getHealth(), getBooks(query)])
      setHealth(healthData)
      setBooks(Array.isArray(booksData) ? booksData : [])
    } catch (err) {
      setError(errorMessage(err, 'Could not load the catalogue'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    if (formError) setFormError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const message = validate(form)
    if (message) return setFormError(message)
    setSaving(true)
    setFormError('')
    try {
      const payload = {
        title: form.title.trim(),
        author: form.author.trim(),
        isbn: form.isbn.trim(),
        copies: form.copies.trim() === '' ? 1 : Number(form.copies),
        category: form.category,
      }
      const created = await createBook(payload)
      setBooks((prev) => [created, ...prev])
      setForm(EMPTY)
    } catch (err) {
      setFormError(errorMessage(err, 'Could not add the book'))
    } finally {
      setSaving(false)
    }
  }

  const onSearch = async (event) => {
    event.preventDefault()
    try {
      setLoading(true)
      setError('')
      setBooks(await getBooks(search))
    } catch (err) {
      setError(errorMessage(err, 'Could not search the catalogue'))
    } finally {
      setLoading(false)
    }
  }

  const totalCopies = books.reduce((sum, book) => sum + (Number(book.copies) || 0), 0)

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-sky-600 uppercase">{appConfig.appName}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Production catalogue</h1>
            <p className="mt-1 text-sm text-slate-500">Optimized Vite build, env-mapped API, deploy-ready configs.</p>
          </div>
          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${health ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
            <span className={`h-2 w-2 rounded-full ${health ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            {health ? `API online · ${health.env}` : 'API offline'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <section className="grid gap-4 sm:grid-cols-3">
          {[
            ['Titles in view', books.length, 'text-slate-900'],
            ['Total copies', totalCopies, 'text-sky-700'],
            ['Build mode', health?.env || 'unknown', 'text-slate-900'],
          ].map(([label, value, tone]) => (
            <article key={label} className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</p>
              <p className={`mt-1 text-3xl font-bold tracking-tight ${tone}`}>{loading && books.length === 0 ? '—' : value}</p>
            </article>
          ))}
        </section>

        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <span>{error}</span>
            <button type="button" onClick={() => load()} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500">Retry</button>
          </div>
        )}

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Library catalogue</h2>
                <p className="mt-0.5 text-xs text-slate-500">Fetched from <code>{appConfig.apiUrl}/books</code>.</p>
              </div>
              <form onSubmit={onSearch} className="flex gap-2">
                <label className="sr-only" htmlFor="search">Search books</label>
                <input id="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, author, ISBN" className={`${FIELD} w-64`} />
                <button type="submit" className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700">Search</button>
              </form>
            </div>

            {loading ? (
              <div className="px-6 py-14 text-center text-sm text-slate-500">Loading catalogue...</div>
            ) : books.length === 0 ? (
              <div className="px-6 py-14 text-center text-sm text-slate-500">No books found.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-[11px] tracking-wider text-slate-500 uppercase">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Book</th>
                      <th className="px-5 py-3 font-semibold">ISBN</th>
                      <th className="px-5 py-3 font-semibold">Category</th>
                      <th className="px-5 py-3 font-semibold">Copies</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {books.map((book) => (
                      <tr key={book.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">{book.title}</p>
                          <p className="text-xs text-slate-500">{book.author}</p>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{book.isbn}</td>
                        <td className="px-5 py-3.5">
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${BADGE[book.category] || BADGE.other}`}>{book.category}</span>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">{book.copies}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-slate-900">Add a book</h2>
            <p className="mt-1 text-xs text-slate-500">Client validation + server validation.</p>
            <form onSubmit={submit} noValidate className="mt-4 space-y-3">
              <div>
                <label htmlFor="title" className="mb-1 block text-xs font-semibold text-slate-600">Title</label>
                <input id="title" value={form.title} onChange={update('title')} className={FIELD} />
              </div>
              <div>
                <label htmlFor="author" className="mb-1 block text-xs font-semibold text-slate-600">Author</label>
                <input id="author" value={form.author} onChange={update('author')} className={FIELD} />
              </div>
              <div>
                <label htmlFor="isbn" className="mb-1 block text-xs font-semibold text-slate-600">ISBN</label>
                <input id="isbn" value={form.isbn} onChange={update('isbn')} placeholder="978-0-13-449416-6" className={FIELD} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="copies" className="mb-1 block text-xs font-semibold text-slate-600">Copies</label>
                  <input id="copies" inputMode="numeric" value={form.copies} onChange={update('copies')} className={FIELD} />
                </div>
                <div>
                  <label htmlFor="category" className="mb-1 block text-xs font-semibold text-slate-600">Category</label>
                  <select id="category" value={form.category} onChange={update('category')} className={`${FIELD} capitalize`}>
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>
              {formError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">{formError}</p>}
              <button type="submit" disabled={saving} className="w-full rounded-lg bg-sky-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500 disabled:opacity-60">
                {saving ? 'Adding...' : 'Add to catalogue'}
              </button>
            </form>
          </section>
        </div>
      </main>
    </div>
  )
}
