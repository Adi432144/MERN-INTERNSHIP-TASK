import { useCallback, useEffect, useState } from 'react'
import { fetchAppointments, errMsg } from '../api.js'
export function useAppointments({q,status}){
  const [items,setItems]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const load = useCallback(async ()=>{
    const controller = new AbortController()
    setLoading(true); setError('')
    try {
      const data = await fetchAppointments({q,status,signal:controller.signal})
      setItems(Array.isArray(data)?data:[])
    } catch(e){ if(e.name!=='CanceledError' && e.code!=='ERR_CANCELED') setError(errMsg(e,'Failed to load appointments')) }
    finally { setLoading(false) }
    return () => controller.abort()
  },[q,status])

  useEffect(()=>{ let cancel; (async()=>{ cancel = await load() })(); return ()=>{ if(typeof cancel==='function') cancel() } },[load])
  return { items, setItems, loading, error, reload: load, setError }
}
