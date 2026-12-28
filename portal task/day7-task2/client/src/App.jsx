import { LibraryProvider } from './context/LibraryContext.jsx'
import Header from './components/Header.jsx'
import StatCards from './components/StatCards.jsx'
import CataloguePanel from './components/CataloguePanel.jsx'
import BookForm from './components/BookForm.jsx'
import LoansPanel from './components/LoansPanel.jsx'
import LoanForm from './components/LoanForm.jsx'

function Dashboard() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <Header />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
        <section>
          <p className="text-xs font-bold tracking-[0.18em] text-teal-600 uppercase">Live library desk</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">One context, every synced view</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Catalogue, members, loans and API policy are loaded through Axios <code>useEffect</code> hooks and shared through React Context.
          </p>
        </section>

        <StatCards />

        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <CataloguePanel />
          <div className="space-y-6">
            <LoanForm />
            <BookForm />
          </div>
        </div>

        <LoansPanel />
      </main>
    </div>
  )
}

export default function App() {
  return (
    <LibraryProvider>
      <Dashboard />
    </LibraryProvider>
  )
}
