import { useCallback, useEffect, useRef, useState } from 'react'
import api from '../api.js'

const toMessage = (err, fallback) => err?.response?.data?.error || err?.message || fallback

export default function useReleases() {
  const [releases, setReleases] = useState([])
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const latest = useRef(0)

  const reload = useCallback(async () => {
    const id = ++latest.current
    setLoading(true)
    try {
      const [releasesRes, healthRes] = await Promise.all([
        api.get('/releases'),
        api.get('/health'),
      ])
      if (id !== latest.current) return
      setReleases(releasesRes.data)
      setHealth(healthRes.data)
      setError('')
    } catch (err) {
      if (id !== latest.current) return
      setError(toMessage(err, 'Could not load releases'))
    } finally {
      if (id === latest.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const addRelease = useCallback(async (payload) => {
    try {
      const { data } = await api.post('/releases', payload)
      setReleases((prev) => [data, ...prev])
      return data
    } catch (err) {
      throw new Error(toMessage(err, 'Could not publish release'))
    }
  }, [])

  return { releases, health, loading, error, reload, addRelease }
}
