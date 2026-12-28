import { useState } from 'react'
import { validateShelfInput } from '../utils/validation.js'

const FIELD =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
const EMPTY = { name: '', location: '' }

export default function ShelfPanel({ shelves, books, onCreate }) {
  const [form, setForm] = useState(EMPTY)
  const [formError, setFormError] = useState('')

  const countFor = (shelfId) => books.filter((book) => book.shelf?._id === shelfId || book.shelf === shelfId).length

  const submit = async (event) => {
    event.preventDefault()
    const { value, error } = validateShelfInput(form)
    if (error) return setFormError(error)
    const result = await onCreate(value)
    if (result.error) return setFormError(result.error)
    setForm(EMPTY)
    setFormError('')
  }

  return (
    <section aria-label="Shelves" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Shelves</h2>
      <p className="mt-1 text-xs text-slate-500">Books reference a shelf; counts update live.</p>

      <form onSubmit={submit} noValidate className="mt-4 space-y-3">
        <div>
          <label htmlFor="shelf-name" className="mb-1 block text-xs font-semibold text-slate-600">
            Shelf name
          </label>
          <input
            id="shelf-name"
            value={form.name}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, name: e.target.value }))
              if (formError) setFormError('')
            }}
            placeholder="e.g. Science Bay"
            className={FIELD}
          />
        </div>
        <div>
          <label htmlFor="shelf-location" className="mb-1 block text-xs font-semibold text-slate-600">
            Location
          </label>
          <input
            id="shelf-location"
            value={form.location}
            onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
            placeholder="e.g. Wall 1"
            className={FIELD}
          />
        </div>
        {formError && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">
            {formError}
          </p>
        )}
        <button
          type="submit"
          className="w-full rounded-lg bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Add shelf
        </button>
      </form>

      <div className="mt-4 space-y-2">
        {shelves.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-500">
            No shelves yet. Add one to start filing books.
          </p>
        ) : (
          shelves.map((shelf) => (
            <div key={shelf._id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{shelf.name}</p>
                <p className="truncate text-xs text-slate-500">{shelf.location || 'No location set'}</p>
              </div>
              <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-600/15">
                {countFor(shelf._id)} {countFor(shelf._id) === 1 ? 'book' : 'books'}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  )
}
