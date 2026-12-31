import { useEffect, useState } from 'react'
import { useAuth } from './context/AuthContext.jsx'
import { api, errMsg } from './api.js'
import { appConfig } from './config.js'

const empty={patientName:'',phone:'',doctorName:'',appointmentDate:'',reason:''}
const field='w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
export default function App(){
  const {user,loading,login,register,logout}=useAuth()
  const [mode,setMode]=useState('login')
  const [authForm,setAuthForm]=useState({name:'',email:'',password:''})
  const [form,setForm]=useState(empty)
  const [items,setItems]=useState([])
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)

  const load=async()=>{ try{ setItems(await api.listAppointments()) } catch(e){ setError(errMsg(e,'Failed to load appointments')) } }
  useEffect(()=>{ if(user) load() },[user])

  const submitAuth=async(e)=>{ e.preventDefault(); setError(''); setBusy(true); try{ if(mode==='register') await register(authForm); else await login({email:authForm.email,password:authForm.password}) } catch(e2){ setError(errMsg(e2,'Authentication failed')) } finally{ setBusy(false) } }
  const submitAppt=async(e)=>{ e.preventDefault(); setError(''); if(!form.patientName.trim()||form.patientName.trim().length<2) return setError('Patient name is required'); if(!/^[0-9+\-\s()]{7,20}$/.test(form.phone)) return setError('Phone number format is invalid'); if(!form.doctorName.trim()) return setError('Doctor name is required'); if(!form.appointmentDate) return setError('Appointment date is required'); if(new Date(form.appointmentDate) < new Date()) return setError('Appointment date must be in the future'); if(form.reason.trim().length<3) return setError('Reason is required'); setBusy(true); try{ const created=await api.createAppointment(form); setItems(p=>[created,...p]); setForm(empty) } catch(e2){ setError(errMsg(e2,'Could not create appointment')) } finally{ setBusy(false) } }
  const setStatus=async(id,status)=>{ try{ const updated=await api.updateStatus(id,status); setItems(p=>p.map(x=>x._id===id?updated:x)) } catch(e){ setError(errMsg(e,'Update failed')) } }

  if(loading) return <div className="p-8 text-sm text-slate-500">Loading session...</div>
  return <div className="min-h-screen bg-slate-100 text-slate-900">
    <header className="border-b bg-white"><div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-600">{appConfig.appName}</p><h1 className="text-2xl font-bold">Hospital Appointment Booking (JWT Auth)</h1></div>{user && <div className="flex items-center gap-3 text-sm"><span className="text-slate-600">{user.name} ({user.role})</span><button onClick={logout} className="rounded-lg bg-slate-200 px-3 py-1.5 font-semibold">Logout</button></div>}</div></header>
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {!user ? (
        <section className="mx-auto max-w-md rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-4 flex gap-2">{['login','register'].map(m=><button key={m} onClick={()=>setMode(m)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${mode===m?'bg-teal-600 text-white':'bg-slate-100'}`}>{m}</button>)}</div>
          <form onSubmit={submitAuth} className="space-y-3">
            {mode==='register' && <div><label className="mb-1 block text-xs font-semibold text-slate-600">Name</label><input className={field} value={authForm.name} onChange={e=>setAuthForm(p=>({...p,name:e.target.value}))} /></div>}
            <div><label className="mb-1 block text-xs font-semibold text-slate-600">Email</label><input className={field} value={authForm.email} onChange={e=>setAuthForm(p=>({...p,email:e.target.value}))} /></div>
            <div><label className="mb-1 block text-xs font-semibold text-slate-600">Password</label><input type="password" className={field} value={authForm.password} onChange={e=>setAuthForm(p=>({...p,password:e.target.value}))} /></div>
            <button disabled={busy} className="w-full rounded-lg bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy?'Please wait...':mode==='register'?'Create account':'Login'}</button>
          </form>
          <p className="mt-3 text-xs text-slate-500">Protected API uses JWT in httpOnly cookie.</p>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          <section className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="text-sm font-semibold">Book appointment</h2><form onSubmit={submitAppt} className="mt-4 space-y-3">
            {[['patientName','Patient name'],['phone','Phone number'],['doctorName','Doctor name']].map(([k,label])=><div key={k}><label className="mb-1 block text-xs font-semibold text-slate-600">{label}</label><input className={field} value={form[k]} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} /></div>)}
            <div><label className="mb-1 block text-xs font-semibold text-slate-600">Appointment date & time</label><input type="datetime-local" className={field} value={form.appointmentDate} onChange={e=>setForm(p=>({...p,appointmentDate:e.target.value}))} /></div>
            <div><label className="mb-1 block text-xs font-semibold text-slate-600">Reason</label><textarea className={field} rows={3} value={form.reason} onChange={e=>setForm(p=>({...p,reason:e.target.value}))} /></div>
            <button disabled={busy} className="w-full rounded-lg bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy?'Saving...':'Book appointment'}</button>
          </form></section>
          <section className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="text-sm font-semibold">Appointments</h2><div className="mt-4 space-y-3">{items.length===0?<p className="text-sm text-slate-500">No appointments yet.</p>:items.map(a=><article key={a._id} className="rounded-xl border px-4 py-3"><div className="flex items-start justify-between gap-3"><div><p className="font-semibold text-sm">{a.patientName}</p><p className="text-xs text-slate-500">{a.phone} ? {a.doctorName}</p></div><span className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-600/15">{a.status}</span></div><p className="mt-1 text-xs text-slate-500">{new Date(a.appointmentDate).toLocaleString()}</p><p className="mt-2 text-sm text-slate-600">{a.reason}</p>{a.status==='booked' && <div className="mt-3 flex gap-2"><button onClick={()=>setStatus(a._id,'completed')} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Complete</button><button onClick={()=>setStatus(a._id,'cancelled')} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold">Cancel</button></div>}</article>)}</div></section>
        </div>
      )}
    </main>
  </div>
}
