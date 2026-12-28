import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '../axios.js'

/**
 * Loads one resource with a clean loader/error lifecycle.
 *
 * - `fetcher(signal)` performs the Axios call; wrap it in useCallback and the
 *   effect re-runs whenever its inputs (filters) change.
 * - In-flight requests are aborted and their late results ignored, so fast
 *   filter changes can never let an older response overwrite a newer one.
 * - `loaded` separates the first-load spinner from background "syncing"
 *   refreshes after mutations, so lists never flash back to a loader.
 */
export default function useLibraryResource(fetcher, { initialData = [], immediate = true } = {}) {
  const [data, setData] = useState(initialData)
  const [loading, setLoading] = useState(immediate)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const requestId = useRef(0)
  const controllerRef = useRef(null)
  const fetcherRef = useRef(fetcher)

  // Keep `reload` referentially stable while still calling the newest fetcher.
  useEffect(() => {
    fetcherRef.current = fetcher
  }, [fetcher])

  const reload = useCallback(async () => {
    const id = ++requestId.current
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller

    setLoading(true)
    setError('')
    try {
      const result = await fetcherRef.current(controller.signal)
      if (id !== requestId.current) return { stale: true }
      setData(result)
      setLoaded(true)
      return { ok: true, data: result }
    } catch (err) {
      if (id !== requestId.current) return { stale: true }
      setError(errorMessage(err, 'Could not load data'))
      return { ok: false, error: err }
    } finally {
      if (id === requestId.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!immediate) return undefined
    reload()
    return () => {
      requestId.current += 1
      controllerRef.current?.abort()
    }
  }, [fetcher, immediate, reload])

  return { data, loading, loaded, error, reload }
}
