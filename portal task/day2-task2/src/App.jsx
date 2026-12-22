import { useState } from 'react'
import TaskForm from './components/TaskForm.jsx'
import TaskList from './components/TaskList.jsx'

const FILTERS = ['all', 'active', 'done']

export default function App() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Design schema', done: true },
    { id: 2, title: 'Build dashboard', done: false },
  ])
  const [filter, setFilter] = useState('all')

  const addTask = (title) => setTasks((prev) => [...prev, { id: Date.now(), title, done: false }])
  const toggleTask = (id) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  const deleteTask = (id) => setTasks((prev) => prev.filter((t) => t.id !== id))

  const visible = tasks.filter((t) =>
    filter === 'all' ? true : filter === 'done' ? t.done : !t.done
  )
  const doneCount = tasks.filter((t) => t.done).length

  return (
    <main className="mx-auto mt-10 max-w-xl rounded-lg bg-white p-6 shadow">
      <h1 className="text-2xl font-bold text-gray-800">Task Dashboard</h1>
      <p className="text-sm text-gray-500">
        {doneCount} of {tasks.length} tasks done
      </p>

      <TaskForm onAdd={addTask} />

      <div className="my-4 flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded px-3 py-1 text-sm font-medium capitalize ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <TaskList tasks={visible} onToggle={toggleTask} onDelete={deleteTask} />
    </main>
  )
}
