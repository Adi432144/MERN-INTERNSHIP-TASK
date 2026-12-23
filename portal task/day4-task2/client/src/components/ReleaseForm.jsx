import { useState } from 'react'

const CHANNELS = ['production', 'staging', 'preview']
const VERSION_PATTERN = /^v?\d+\.\d+\.\d+$/i
const EMPTY_FORM = { version: '', title: '', channel: 'staging', notes: '' }

export default function ReleaseForm({ onPublish }) {
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }))

  const validate = () => {
    const version = form.version.trim()
    const title = form.title.trim()
    const notes = form.notes.trim()

    if (!version) return 'Version is required'
    if (!VERSION_PATTERN.test(version)) return 'Version must look like v1.2.3'
    if (!title) return 'Title is required'
    if (title.length < 3) return 'Title must be at least 3 characters'
    if (title.length > 80) return 'Title must be 80 characters or fewer'
    if (notes.length > 300) return 'Notes must be 300 characters or fewer'
    if (!CHANNELS.includes(form.channel)) return 'Channel must be production, staging, or preview'
    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const problem = validate()
    if (problem) return setError(problem)

    setSaving(true)
    setError('')
    try {
      await onPublish({
        version: form.version.trim(),
        title: form.title.trim(),
        channel: form.channel,
        notes: form.notes.trim(),
      })
      setForm((prev) => ({ ...EMPTY_FORM, channel: prev.channel }))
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
      <h2 className="mb-4 text-sm font-semibold tracking-wide text-slate-900 uppercase">Publish a release</h2>
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div className="grid grid-cols-[1fr_1.2fr] gap-3">
          <div>
            <label htmlFor="release-version" className="mb-1 block text-xs font-medium text-slate-600">
              Version
            </label>
            <input id="release-version" value={form.version} onChange={update('version')} placeholder="v2.5.0" className={field} />
          </div>
          <div>
            <label htmlFor="release-channel" className="mb-1 block text-xs font-medium text-slate-600">
              Channel
            </label>
            <select id="release-channel" value={form.channel} onChange={update('channel')} className={field}>
              {CHANNELS.map((channel) => (
                <option key={channel} value={channel}>
                  {channel[0].toUpperCase() + channel.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="release-title" className="mb-1 block text-xs font-medium text-slate-600">
            Title
          </label>
          <input id="release-title" value={form.title} onChange={update('title')} placeholder="e.g. Faster first paint" className={field} />
        </div>
        <div>
          <label htmlFor="release-notes" className="mb-1 block text-xs font-medium text-slate-600">
            Notes
          </label>
          <textarea id="release-notes" rows={3} value={form.notes} onChange={update('notes')} placeholder="What changed in this release?" className={field} />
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
          {saving ? 'Publishing...' : 'Publish release'}
        </button>
      </form>
    </section>
  )
}
