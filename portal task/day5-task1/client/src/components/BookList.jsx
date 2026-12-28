const BADGE = {
  fiction: 'bg-violet-50 text-violet-700 border-violet-200',
  'non-fiction': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  science: 'bg-sky-50 text-sky-700 border-sky-200',
  history: 'bg-amber-50 text-amber-700 border-amber-200',
  other: 'bg-slate-100 text-slate-600 border-slate-200',
}

export default function BookList({ books, searching }) {
  if (books.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center text-sm text-slate-500">
        {searching ? 'No books match your search.' : 'No books in the catalogue yet. Add your first book.'}
      </p>
    )
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {books.map((book) => (
        <li key={book.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-slate-900">{book.title}</h3>
              <p className="text-sm text-slate-500">{book.author}</p>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${
                BADGE[book.category] || BADGE.other
              }`}
            >
              {book.category}
            </span>
          </div>
          <p className="mt-3 text-xs font-medium text-slate-500">
            {book.copies} {book.copies === 1 ? 'copy' : 'copies'} available
          </p>
        </li>
      ))}
    </ul>
  )
}
