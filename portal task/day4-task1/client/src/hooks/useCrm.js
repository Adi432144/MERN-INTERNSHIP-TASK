import { useCallback, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import api from '../api.js'

const toMessage = (err, fallback) => err?.response?.data?.error || err?.message || fallback

export default function useCrm() {
  const [companies, setCompanies] = useState([])
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [live, setLive] = useState(false)
  const latest = useRef(0)

  // Fetch both collections together so the relational listing stays in sync.
  const reload = useCallback(async ({ silent = false } = {}) => {
    const id = ++latest.current
    if (!silent) setLoading(true)
    try {
      const [companyRes, contactRes] = await Promise.all([
        api.get('/companies'),
        api.get('/contacts'),
      ])
      if (id !== latest.current) return
      setCompanies(companyRes.data)
      setContacts(contactRes.data)
      setError('')
    } catch (err) {
      if (id !== latest.current) return
      setError(toMessage(err, 'Could not load CRM data'))
    } finally {
      if (id === latest.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
    const socket = io(import.meta.env.VITE_SOCKET_URL || undefined)
    const onConnect = () => setLive(true)
    const onDisconnect = () => setLive(false)
    const onChanged = () => reload({ silent: true })

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('crm:changed', onChanged)

    return () => {
      socket.off?.('connect', onConnect)
      socket.off?.('disconnect', onDisconnect)
      socket.off?.('crm:changed', onChanged)
      socket.disconnect()
    }
  }, [reload])

  const createCompany = useCallback(async (payload) => {
    try {
      const { data } = await api.post('/companies', payload)
      setCompanies((prev) => [data, ...prev])
      return data
    } catch (err) {
      throw new Error(toMessage(err, 'Could not create company'))
    }
  }, [])

  const createContact = useCallback(async (payload) => {
    try {
      const { data } = await api.post('/contacts', payload)
      setContacts((prev) => [data, ...prev])
      return data
    } catch (err) {
      throw new Error(toMessage(err, 'Could not create contact'))
    }
  }, [])

  const updateContact = useCallback(async (id, updates) => {
    try {
      const { data } = await api.patch(`/contacts/${id}`, updates)
      setContacts((prev) => prev.map((contact) => (contact._id === id ? data : contact)))
      return data
    } catch (err) {
      throw new Error(toMessage(err, 'Could not update contact'))
    }
  }, [])

  const deleteContact = useCallback(async (id) => {
    try {
      await api.delete(`/contacts/${id}`)
      setContacts((prev) => prev.filter((contact) => contact._id !== id))
    } catch (err) {
      throw new Error(toMessage(err, 'Could not delete contact'))
    }
  }, [])

  return {
    companies,
    contacts,
    loading,
    error,
    live,
    reload,
    createCompany,
    createContact,
    updateContact,
    deleteContact,
  }
}
