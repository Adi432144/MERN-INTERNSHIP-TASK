import { useState } from 'react'

const STATUS_STYLE = {
  lead: 'bg-amber-50 text-amber-700 border-amber-200',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  inactive: 'bg-slate-100 text-slate-600 border-slate-200',
}

export default function ContactList({ contacts, onStatusChange, onDelete }) {
  const [actionError, setActionError] = useState('')

  const run = async (action) => {
    setActionError('')
    try {
      await action()
    } catch (err) {
      setActionError(err.message)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="text-sm font-semibold tracking-wide text-slate-900 uppercase">Contacts</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
          {contacts.length} total
        </span>
      </div>

      {actionError && (
        <p role="alert" className="mx-5 mt-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
          {actionError}
        </p>
      )}

      {contacts.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-500">
          No contacts yet. Add your first contact.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Contact</th>
                <th className="px-5 py-3 font-semibold">Company</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {contacts.map((contact) => (
                <tr key={contact._id} className="align-middle hover:bg-slate-50/60">
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-900">{contact.name}</p>
                    <p className="text-xs text-slate-500">{contact.email}</p>
                    {contact.phone && <p className="text-xs text-slate-400">{contact.phone}</p>}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-800">{contact.company?.name || 'Unassigned'}</p>
                    <p className="text-xs text-slate-500">{contact.company?.industry || 'General'}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      aria-label={`Status for ${contact.name}`}
                      value={contact.status}
                      onChange={(event) => run(() => onStatusChange(contact._id, event.target.value))}
                      className={`rounded-full border px-2.5 py-1 text-xs font-semibold outline-none ${STATUS_STYLE[contact.status] || STATUS_STYLE.inactive}`}
                    >
                      <option value="lead">Lead</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      aria-label={`Delete ${contact.name}`}
                      onClick={() => run(() => onDelete(contact._id))}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                    >
                      Delete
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
