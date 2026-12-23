import { useState } from 'react'

export default function CompanyPanel({ companies, contacts, onCreate }) {
  const [name, setName] = useState('')
  const [industry, setIndustry] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const countFor = (companyId) => contacts.filter((contact) => contact.company?._id === companyId).length

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return setError('Company name is required')
    if (trimmed.length < 2) return setError('Company name must be at least 2 characters')

    setSaving(true)
    setError('')
    try {
      await onCreate({ name: trimmed, industry: industry.trim() })
      setName('')
      setIndustry('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-wide text-slate-900 uppercase">Companies</h2>
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
          {companies.length}
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label htmlFor="company-name" className="mb-1 block text-xs font-medium text-slate-600">
            Company name
          </label>
          <input
            id="company-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Nexora Labs"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        <div>
          <label htmlFor="company-industry" className="mb-1 block text-xs font-medium text-slate-600">
            Industry
          </label>
          <input
            id="company-industry"
            value={industry}
            onChange={(event) => setIndustry(event.target.value)}
            placeholder="e.g. Software"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {saving ? 'Adding...' : 'Add company'}
        </button>
      </form>

      <ul className="mt-4 space-y-2">
        {companies.length === 0 && (
          <li className="rounded-lg border border-dashed border-slate-200 px-3 py-2 text-xs text-slate-500">
            No companies yet. Add one to assign contacts.
          </li>
        )}
        {companies.map((company) => (
          <li
            key={company._id}
            className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-800">{company.name}</p>
              <p className="truncate text-xs text-slate-500">{company.industry || 'General'}</p>
            </div>
            <span className="ml-2 shrink-0 rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600 shadow-sm">
              {countFor(company._id)} {countFor(company._id) === 1 ? 'contact' : 'contacts'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
