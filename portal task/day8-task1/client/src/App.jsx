import useLibraryCrm from './hooks/useLibraryCrm.js'
import ShelfPanel from './components/ShelfPanel.jsx'
import BookForm from './components/BookForm.jsx'
import BookList from './components/BookList.jsx'
import { appConfig } from './config.js'

export default function App() {
  const { shelves, books, loading, loaded, error, live, reload, createShelf, createBook, updateBook, deleteBook } =
    useLibraryCrm()

  const shelfCount = shelves.length
  const bookCount = books.length
  const availableTitles = books.filter((book) => book.copies > 0).length

  const stats = [
    { label: 'Shelves', value: shelfCount, accent: 'text-indigo-600' },
    { label: 'Books filed', value: bookCount, accent: 'text-slate-900' },
    { label: 'Titles available', value: availableTitles, accent: 'text-emerald-600' },
  ]

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold tracking-widest text-indigo-600 uppercase">{appConfig.appName}</p>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Relational real-time catalogue</h1>
          </div>
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
              live ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-50 text-slate-500'
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${live ? 'animate-pulse bg-emerald-500' : 'bg-slate-400'}`} />
            {live ? 'Live sync' : 'Connecting...'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{stat.label}</p>
              <p className={`mt-1 text-2xl font-bold ${stat.accent}`}>{loading && !loaded ? '—' : stat.value}</p>
            </div>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => reload()}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
            >
              Retry
            </button>
          </div>
        )}

        {loading && !loaded ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500 shadow-sm">
            Loading the relational catalogue...
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">
            <div className="space-y-6">
              <ShelfPanel shelves={shelves} books={books} onCreate={createShelf} />
              <BookForm shelves={shelves} onCreate={createBook} />
            </div>
            <BookList books={books} onUpdate={updateBook} onDelete={deleteBook} />
          </div>
        )}
      </main>
    </div>
  )
}
