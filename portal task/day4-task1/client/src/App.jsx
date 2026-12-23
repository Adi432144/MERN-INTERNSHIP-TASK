import useCrm from './hooks/useCrm.js'
import CompanyPanel from './components/CompanyPanel.jsx'
import ContactForm from './components/ContactForm.jsx'
import ContactList from './components/ContactList.jsx'

export default function App() {
  const {
    companies,
    contacts,
    loading,
    error,
    live,
    reload,
    createCompany,
    createContact,
    updateContact,
    deleteContact,
  } = useCrm()

  const activeCount = contacts.filter((contact) => contact.status === 'active').length
  const firstLoad = loading && companies.length === 0 && contacts.length === 0

  const stats = [
    { label: 'Companies', value: companies.length, accent: 'text-indigo-600' },
    { label: 'Contacts', value: contacts.length, accent: 'text-slate-900' },
    { label: 'Active clients', value: activeCount, accent: 'text-emerald-600' },
  ]

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold tracking-widest text-indigo-600 uppercase">Day 4 · Task 1</p>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Interactive REST CRM</h1>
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
              <p className={`mt-1 text-2xl font-bold ${stat.accent}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {error && (
          <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => reload()}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
            >
              Retry
            </button>
          </div>
        )}

        {firstLoad ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500 shadow-sm">
            Loading CRM data...
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">
            <div className="space-y-6">
              <CompanyPanel companies={companies} contacts={contacts} onCreate={createCompany} />
              <ContactForm companies={companies} onCreate={createContact} />
            </div>
            <ContactList
              contacts={contacts}
              onStatusChange={(id, status) => updateContact(id, { status })}
              onDelete={deleteContact}
            />
          </div>
        )}
      </main>
    </div>
  )
}
