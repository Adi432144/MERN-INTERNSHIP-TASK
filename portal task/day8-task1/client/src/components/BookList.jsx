const BADGE = {
  fiction: 'bg-violet-50 text-violet-700 ring-violet-600/15',
  'non-fiction': 'bg-teal-50 text-teal-700 ring-teal-600/15',
  science: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  history: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  other: 'bg-slate-100 text-slate-600 ring-slate-500/15',
}

export default function BookList({ books, onUpdate, onDelete }) {
  return (
    <section aria-label="Catalogue listing" className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold text-slate-900">Relational catalogue</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Every book row joins its shelf from the server; changes broadcast to all connected clients.
        </p>
      </div>

      {books.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-sm font-semibold text-slate-700">No books yet</p>
          <p className="mt-1 text-xs text-slate-500">Add a shelf, then file your first book.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Book</th>
                <th className="px-5 py-3 font-semibold">ISBN</th>
                <th className="px-5 py-3 font-semibold">Shelf</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold">Copies</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {books.map((book) => (
                <tr key={book._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{book.title}</p>
                    <p className="text-xs text-slate-500">{book.author}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{book.isbn}</td>
                  <td className="px-5 py-3.5">
                    <p className="text-xs font-semibold text-indigo-700">{book.shelf?.name || '—'}</p>
                    <p className="text-[11px] text-slate-400">{book.shelf?.location || ''}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${BADGE[book.category] || BADGE.other}`}>
                      {book.category || 'other'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs font-semibold ${book.copies > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {book.copies} {book.copies === 1 ? 'copy' : 'copies'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => onDelete(book._id)}
                      aria-label={`Remove ${book.title}`}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-600 transition hover:border-rose-300 hover:text-rose-700"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
