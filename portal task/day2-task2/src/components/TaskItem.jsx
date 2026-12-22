export default function TaskItem({ task, onToggle, onDelete }) {
  return (
    <li className="flex items-center justify-between rounded border border-gray-200 p-3">
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} />
        <span className={task.done ? 'text-gray-400 line-through' : 'text-gray-800'}>
          {task.title}
        </span>
      </label>
      <button onClick={() => onDelete(task.id)} className="text-sm text-red-600 hover:underline">
        Delete
      </button>
    </li>
  )
}
