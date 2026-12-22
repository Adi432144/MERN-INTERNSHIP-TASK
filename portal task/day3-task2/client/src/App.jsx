import useTasks from './hooks/useTasks.js'
import TaskForm from './components/TaskForm.jsx'
import TaskList from './components/TaskList.jsx'

export default function App() {
  const { tasks, loading, error, reload, addTask } = useTasks()

  return (
    <main>
      <h1>Tasks</h1>
      <TaskForm onAdd={addTask} />
      {loading ? (
        <p className="muted">Loading tasks...</p>
      ) : error ? (
        <div className="error" role="alert">
          <p>{error}</p>
          <button onClick={reload}>Retry</button>
        </div>
      ) : (
        <TaskList tasks={tasks} />
      )}
    </main>
  )
}
