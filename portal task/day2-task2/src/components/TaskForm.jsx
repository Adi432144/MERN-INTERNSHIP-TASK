import { useState } from 'react'

export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const value = title.trim()
    if (!value) return setError('Task title is required')
    if (value.length < 3) return setError('Task title must be at least 3 characters')
    setError('')
    onAdd(value)
    setTitle('')
  }

  return (
    <form onSubmit={submit} className="mt-4">
      <div className="flex gap-2">
        <input
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            if (error) setError('')
          }}
          placeholder="Add a task..."
          className={`flex-1 rounded border px-3 py-2 outline-none focus:border-blue-500 ${
            error ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        <button className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700">
          Add
        </button>
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </form>
  )
}
