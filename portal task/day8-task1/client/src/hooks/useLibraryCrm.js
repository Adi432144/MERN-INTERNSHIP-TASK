import { useCallback, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import api from '../api.js'
import { appConfig } from '../config.js'

const toMessage = (err, fallback) => err?.response?.data?.error || err?.message || fallback

/**
 * One hook owns the relational listing: shelves, books, loading, error, live
 * status and mutations. Socket.IO `library:changed` events trigger a silent
 * refetch of both collections, and the request-id guard makes sure a stale
 * response can never overwrite a newer one.
 */
export default function useLibraryCrm() {
  const [shelves, setShelves] = useState([])
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState('')
  const [live, setLive] = useState(false)
  const latest = useRef(0)

  const reload = useCallback(async ({ silent = false } = {}) => {
    const id = ++latest.current
    if (!silent) setLoading(true)
    try {
      const [shelfRes, bookRes] = await Promise.all([api.get('/shelves'), api.get('/books')])
      if (id !== latest.current) return
      setShelves(Array.isArray(shelfRes.data) ? shelfRes.data : [])
      setBooks(Array.isArray(bookRes.data) ? bookRes.data : [])
      setError('')
      setLoaded(true)
    } catch (err) {
      if (id !== latest.current) return
      setError(toMessage(err, 'Could not load library data'))
    } finally {
      if (id === latest.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
    const socket = io(appConfig.socketUrl || undefined)
    const onConnect = () => setLive(true)
    const onDisconnect = () => setLive(false)
    const onChanged = () => reload({ silent: true })

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('library:changed', onChanged)

    return () => {
      socket.off?.('connect', onConnect)
      socket.off?.('disconnect', onDisconnect)
      socket.off?.('library:changed', onChanged)
      socket.disconnect()
    }
  }, [reload])

  const createShelf = useCallback(async (payload) => {
    try {
      const { data } = await api.post('/shelves', payload)
      setShelves((prev) => [data, ...prev])
      return { ok: true, data }
    } catch (err) {
      return { error: toMessage(err, 'Could not create the shelf') }
    }
  }, [])

  const createBook = useCallback(async (payload) => {
    try {
      const { data } = await api.post('/books', payload)
      setBooks((prev) => [data, ...prev])
      return { ok: true, data }
    } catch (err) {
      return { error: toMessage(err, 'Could not add the book') }
    }
  }, [])

  const updateBook = useCallback(async (id, updates) => {
    try {
      const { data } = await api.patch(`/books/${id}`, updates)
      setBooks((prev) => prev.map((book) => (book._id === id ? data : book)))
      return { ok: true, data }
    } catch (err) {
      const message = toMessage(err, 'Could not update the book')
      setError(message)
      return { error: message }
    }
  }, [])

  const deleteBook = useCallback(async (id) => {
    try {
      await api.delete(`/books/${id}`)
      setBooks((prev) => prev.filter((book) => book._id !== id))
      return { ok: true }
    } catch (err) {
      const message = toMessage(err, 'Could not remove the book')
      setError(message)
      return { error: message }
    }
  }, [])

  return {
    shelves,
    books,
    loading,
    loaded,
    error,
    live,
    reload,
    createShelf,
    createBook,
    updateBook,
    deleteBook,
  }
}
