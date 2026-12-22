import { useCallback, useEffect, useState } from 'react'
import api from '../api.js'

export default function useTasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadTasks = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/tasks')
      setTasks(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load tasks')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  const addTask = async (title) => {
    const { data } = await api.post('/tasks', { title })
    setTasks((prev) => [...prev, data])
  }

  return { tasks, loading, error, reload: loadTasks, addTask }
}
