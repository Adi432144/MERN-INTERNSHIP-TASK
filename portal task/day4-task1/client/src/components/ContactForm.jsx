import { useState } from 'react'

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/
const STATUSES = ['lead', 'active', 'inactive']

export default function ContactForm({ companies, onCreate }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', status: 'lead' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }))

  const validate = () => {
    const name = form.name.trim()
    if (!name) return 'Contact name is required'
    if (name.length < 2) return 'Contact name must be at least 2 characters'
    if (!form.email.trim()) return 'Email is required'
    if (!EMAIL_PATTERN.test(form.email.trim())) return 'Enter a valid email address'
    if (!form.company) return 'Please select a company'
    if (!STATUSES.includes(form.status)) return 'Status must be lead, active, or inactive'
    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const problem = validate()
    if (problem) return setError(problem)

    setSaving(true)
    setError('')
    try {
      await onCreate({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company,
        status: form.status,
      })
      setForm((prev) => ({ ...prev, name: '', email: '', phone: '' }))
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const field =
    'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-sm font-semibold tracking-wide text-slate-900 uppercase">New contact</h2>
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label htmlFor="contact-name" className="mb-1 block text-xs font-medium text-slate-600">
            Full name
          </label>
          <input id="contact-name" value={form.name} onChange={update('name')} placeholder="e.g. Sara Ali" className={field} />
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-1 block text-xs font-medium text-slate-600">
            Email
          </label>
          <input id="contact-email" type="email" value={form.email} onChange={update('email')} placeholder="sara@example.com" className={field} />
        </div>
        <div>
          <label htmlFor="contact-phone" className="mb-1 block text-xs font-medium text-slate-600">
            Phone
          </label>
          <input id="contact-phone" value={form.phone} onChange={update('phone')} placeholder="+92 300 1234567" className={field} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="contact-company" className="mb-1 block text-xs font-medium text-slate-600">
              Company
            </label>
            <select id="contact-company" value={form.company} onChange={update('company')} className={field}>
              <option value="">Select company</option>
              {companies.map((company) => (
                <option key={company._id} value={company._id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="contact-status" className="mb-1 block text-xs font-medium text-slate-600">
              Status
            </label>
            <select id="contact-status" value={form.status} onChange={update('status')} className={field}>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status[0].toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Add contact'}
        </button>
      </form>
    </section>
  )
}
