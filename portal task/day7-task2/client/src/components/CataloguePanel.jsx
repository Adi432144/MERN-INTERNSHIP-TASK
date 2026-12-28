import { useLibrary } from '../context/LibraryContext.jsx'
import { CATEGORIES } from '../utils/validation.js'

const FIELD =
  'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100'

const BADGE = {
  fiction: 'bg-violet-50 text-violet-700 ring-violet-600/15',
  'non-fiction': 'bg-teal-50 text-teal-700 ring-teal-600/15',
  science: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  history: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  other: 'bg-slate-100 text-slate-600 ring-slate-500/15',
}

export default function CataloguePanel() {
  const { books, search, setSearch, category, setCategory, searchPending } = useLibrary()
  const syncing = searchPending || (books.loading && books.loaded)

  const clearFilters = () => {
    setSearch('')
    setCategory('')
  }

  return (
    <section aria-label="Library catalogue" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900">Library catalogue</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Loaded from <code>GET /api/books</code> through the Vite proxy; filters re-run the hook effect.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {syncing && (
            <span className="animate-pulse rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-600/15">
              Syncing...
            </span>
          )}
          <button
            type="button"
            onClick={books.reload}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
        <div className="min-w-[200px] flex-1">
          <label htmlFor="catalogue-search" className="mb-1 block text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Search catalogue
          </label>
          <input
            id="catalogue-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Title, author or ISBN"
            className={`${FIELD} w-full`}
          />
        </div>
        <div className="w-44">
          <label htmlFor="catalogue-category" className="mb-1 block text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
            Filter category
          </label>
          <select
            id="catalogue-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className={`${FIELD} w-full capitalize`}
          >
            <option value="">All categories</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <p className="ml-auto pb-2 text-xs font-medium text-slate-500">
          {books.loaded ? `${books.data.length} title${books.data.length === 1 ? '' : 's'} in view` : 'Waiting for first load'}
        </p>
      </div>

      {books.error && books.loaded && (
        <div role="alert" className="mx-5 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <span>{books.error}</span>
          <button type="button" onClick={books.reload} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500">
            Retry
          </button>
        </div>
      )}

      {books.loading && !books.loaded ? (
        <div className="px-6 py-16 text-center">
          <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-teal-500" />
          <p className="text-sm font-medium text-slate-500">Loading catalogue...</p>
        </div>
      ) : books.error && !books.loaded ? (
        <div role="alert" className="px-6 py-14 text-center">
          <p className="text-sm font-semibold text-rose-700">{books.error}</p>
          <p className="mt-1 text-xs text-slate-500">The rest of the dashboard keeps working while the catalogue retries.</p>
          <button type="button" onClick={books.reload} className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700">
            Retry
          </button>
        </div>
      ) : books.data.length === 0 ? (
        <div className="px-6 py-14 text-center">
          <p className="text-sm font-semibold text-slate-700">
            {search || category ? 'No books match the current filters' : 'No books in the catalogue yet'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {search || category ? 'Try a different search term or clear the category filter.' : 'Add the first title using the form.'}
          </p>
          {(search || category) && (
            <button type="button" onClick={clearFilters} className="mt-4 rounded-lg border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700">
              Clear filters
            </button>
          )}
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
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {books.data.map((book, index) => {
                const available = Number(book.availableCopies) || 0
                const copies = Number(book.copies) || 0
                return (
                  <tr key={book.id ?? book.isbn ?? index} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{book.title}</p>
                      <p className="text-xs text-slate-500">{book.author}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{book.isbn}</td>
                    <td className="px-5 py-3.5">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${BADGE[book.category] || BADGE.other}`}>
                        {book.category || 'other'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs font-semibold ${available > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                        {available} of {copies} available
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
