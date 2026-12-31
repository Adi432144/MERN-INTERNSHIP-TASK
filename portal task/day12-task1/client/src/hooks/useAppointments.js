import { useCallback, useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { listAppointments, errMsg } from '../api.js'
export function useAppointments({q,status}){
  const [items,setItems]=useState([]); const [loading,setLoading]=useState(true); const [error,setError]=useState('')
  const load=useCallback(async ()=>{ setLoading(true); setError(''); try{ setItems(await listAppointments({q,status})) } catch(e){ setError(errMsg(e,'Failed to load appointments')) } finally{ setLoading(false) } },[q,status])
  useEffect(()=>{ load() },[load])
  useEffect(()=>{ const socket=io(import.meta.env.VITE_SOCKET_URL || undefined, { transports:['websocket','polling'] }); socket.on('appointment:changed', load); return ()=>socket.close() },[load])
  return {items,loading,error,reload:load}
}
