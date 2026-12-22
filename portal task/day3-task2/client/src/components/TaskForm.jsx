import { useState } from 'react'

export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const value = title.trim()
    if (!value) return setError('Task title is required')
    if (value.length < 3) return setError('Task title must be at least 3 characters')

    setSaving(true)
    setError('')
    try {
      await onAdd(value)
      setTitle('')
    } catch (err) {
      setError(err.response?.data?.error || 'Could not add task')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="row">
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            if (error) setError('')
          }}
          placeholder="Add a task..."
        />
        <button disabled={saving}>{saving ? 'Saving...' : 'Add'}</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  )
}
