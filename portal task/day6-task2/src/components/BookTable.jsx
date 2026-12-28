import { safeList } from '../utils/validation.js'

const BADGE = {
  fiction: 'bg-violet-50 text-violet-700 ring-violet-600/15',
  'non-fiction': 'bg-teal-50 text-teal-700 ring-teal-600/15',
  science: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  history: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  other: 'bg-slate-100 text-slate-600 ring-slate-500/15',
}

export function availabilityLabel(book) {
  const copies = Number(book?.copies) || 0
  const available = Number(book?.available) || 0
  if (copies === 0) return 'Not stocked'
  if (available === 0) return 'All on loan'
  return `${available} of ${copies} available`
}

export default function BookTable({ books, search = '' }) {
  const list = safeList(books)
  if (list.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <p className="text-sm font-semibold text-slate-700">The catalogue is empty</p>
        <p className="mt-1 text-sm text-slate-500">Add a first book using the form to start tracking copies.</p>
      </div>
    )
  }

  const query = String(search || '').trim().toLowerCase()
  const filtered = query
    ? list.filter((book) =>
        [book.title, book.author, book.isbn, book.category].some((value) => String(value ?? '').toLowerCase().includes(query))
      )
    : list

  if (filtered.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <p className="text-sm font-semibold text-slate-700">No books match “{search}”</p>
        <p className="mt-1 text-sm text-slate-500">Try a different title, author or ISBN.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">Catalogue</h2>
        <span className="text-xs font-medium text-slate-500">{filtered.length} shown</span>
      </div>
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
            {filtered.map((book) => {
              const available = Number(book.available) || 0
              return (
                <tr key={book.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{String(book.title ?? 'Untitled')}</p>
                    <p className="text-xs text-slate-500">{String(book.author ?? 'Unknown author')}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{String(book.isbn ?? '—')}</td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${BADGE[book.category] || BADGE.other}`}>
                      {String(book.category ?? 'other')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        available > 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${available > 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      {availabilityLabel(book)}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
