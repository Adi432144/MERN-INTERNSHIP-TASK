import { useCallback, useEffect, useRef, useState } from 'react'
import { createBook, getBooks, getHealth } from './api.js'
import BookForm from './components/BookForm.jsx'
import BookList from './components/BookList.jsx'

const errorText = (err, fallback) => err?.response?.data?.error || err?.message || fallback

export default function App() {
  const [health, setHealth] = useState(null)
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [searchError, setSearchError] = useState('')
  const [searchedFor, setSearchedFor] = useState('')
  const latest = useRef(0)

  const load = useCallback(async (query = '') => {
    const id = ++latest.current
    setLoading(true)
    setError('')
    try {
      const [healthData, bookData] = await Promise.all([getHealth(), getBooks(query)])
      if (id !== latest.current) return
      setHealth(healthData)
      setBooks(bookData)
      setSearchedFor(query)
    } catch (err) {
      if (id !== latest.current) return
      setError(errorText(err, 'Could not load the library catalogue'))
    } finally {
      if (id === latest.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const handleSearch = (event) => {
    event.preventDefault()
    const query = search.trim()
    if (query.length === 1) {
      setSearchError('Type at least 2 characters to search')
      return
    }
    setSearchError('')
    setSearch('')
    load(query)
  }

  const handleAdd = async (payload) => {
    try {
      const book = await createBook(payload)
      setBooks((prev) => [...prev, book])
      return book
    } catch (err) {
      throw new Error(errorText(err, 'Could not add the book'))
    }
  }

  const totalCopies = books.reduce((sum, book) => sum + book.copies, 0)
  const firstLoad = loading && books.length === 0

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold tracking-widest text-emerald-600 uppercase">Day 5 · Task 1</p>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Library Management System</h1>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
              health
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : error
                  ? 'border-red-200 bg-red-50 text-red-700'
                  : 'border-slate-200 bg-slate-50 text-slate-500'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${health ? 'bg-emerald-500' : error ? 'bg-red-500' : 'bg-slate-400'}`} />
            {health ? `API connected · ${health.env}` : error ? 'API offline' : 'Connecting...'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {[
            ['Books shown', books.length, 'text-slate-900'],
            ['Total copies', totalCopies, 'text-emerald-600'],
            ['API service', health?.service || '—', 'text-slate-900 text-lg'],
          ].map(([label, value, accent]) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</p>
              <p className={`mt-1 text-2xl font-bold ${accent}`}>{value}</p>
            </div>
          ))}
        </div>

        {error && (
          <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => load(searchedFor)}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
            >
              Retry
            </button>
          </div>
        )}

        {firstLoad ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500 shadow-sm">
            Loading library catalogue...
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">
            <BookForm onAdd={handleAdd} />
            <section className="space-y-4">
              <form onSubmit={handleSearch} noValidate className="flex flex-wrap items-start gap-2">
                <div className="min-w-0 flex-1">
                  <input
                    aria-label="Search books"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value)
                      if (searchError) setSearchError('')
                    }}
                    placeholder="Search by title or author..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                  {searchError && (
                    <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                      {searchError}
                    </p>
                  )}
                </div>
                <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800">
                  Search
                </button>
              </form>
              {searchedFor && (
                <p className="text-xs text-slate-500">
                  Results for <span className="font-semibold text-slate-700">“{searchedFor}”</span>
                </p>
              )}
              <BookList books={books} searching={Boolean(searchedFor)} />
            </section>
          </div>
        )}
      </main>
    </div>
  )
}
