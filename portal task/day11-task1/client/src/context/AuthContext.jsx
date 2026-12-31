import { createContext, useContext, useEffect, useState } from 'react'
import { api, errMsg } from '../api.js'
const AuthContext = createContext(null)
export function AuthProvider({children}){
  const [user,setUser]=useState(null)
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  useEffect(()=>{ let on=true; (async()=>{ try{ const d=await api.me(); if(on) setUser(d.user) } catch { if(on) setUser(null) } finally { if(on) setLoading(false) } })(); return ()=>{on=false} },[])
  const login = async (payload)=>{ setError(''); const d=await api.login(payload); setUser(d.user); return d.user }
  const register = async (payload)=>{ setError(''); const d=await api.register(payload); setUser(d.user); return d.user }
  const logout = async ()=>{ try{ await api.logout() } finally { setUser(null) } }
  return <AuthContext.Provider value={{user,loading,error,setError,login,register,logout}}>{children}</AuthContext.Provider>
}
export const useAuth=()=>useContext(AuthContext)
