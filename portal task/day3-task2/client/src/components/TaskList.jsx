export default function TaskList({ tasks }) {
  if (!tasks.length) return <p className="muted">No tasks yet. Add one above.</p>

  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>{task.title}</li>
      ))}
    </ul>
  )
}
