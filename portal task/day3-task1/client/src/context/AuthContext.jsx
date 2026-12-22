import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)

const request = async (url, options = {}) => {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || 'Request failed')
  return data
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    request('/api/auth/me')
      .then((data) => active && setUser(data.user))
      .catch(() => active && setUser(null))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const login = async (credentials) => {
    const data = await request('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials) })
    setUser(data.user)
  }

  const register = async (details) => {
    const data = await request('/api/auth/register', { method: 'POST', body: JSON.stringify(details) })
    setUser(data.user)
  }

  const logout = async () => {
    await request('/api/auth/logout', { method: 'POST' })
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
