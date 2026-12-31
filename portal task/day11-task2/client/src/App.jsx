import { useEffect, useState } from 'react'
import { appConfig } from './config.js'
import { createAppointment, fetchDoctors, updateStatus, errMsg } from './api.js'
import { useAppointments } from './hooks/useAppointments.js'

const empty={patientName:'',phone:'',doctorName:'',appointmentDate:'',reason:''}
const field='w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
export default function App(){
  const [doctors,setDoctors]=useState([])
  const [q,setQ]=useState(''); const [statusFilter,setStatusFilter]=useState('all')
  const [form,setForm]=useState(empty); const [formError,setFormError]=useState(''); const [saving,setSaving]=useState(false)
  const {items,setItems,loading,error,reload,setError}=useAppointments({q,status:statusFilter})

  useEffect(()=>{ (async()=>{ try{ setDoctors(await fetchDoctors()) } catch(e){ setError(errMsg(e,'Failed to load doctors')) } })() },[setError])

  const submit=async(e)=>{ e.preventDefault(); setFormError(''); const {patientName,phone,doctorName,appointmentDate,reason}=form;
    if(!patientName.trim()||patientName.trim().length<2) return setFormError('Patient name is required');
    if(!/^[0-9+\-\s()]{7,20}$/.test(phone)) return setFormError('Phone number format is invalid');
    if(!doctorName) return setFormError('Doctor name is required');
    if(!appointmentDate || Number.isNaN(new Date(appointmentDate).getTime())) return setFormError('Appointment date is invalid');
    if(new Date(appointmentDate) < new Date()) return setFormError('Appointment date must be in the future');
    if(reason.trim().length<3) return setFormError('Reason is required');
    setSaving(true); try{ const created=await createAppointment(form); setItems(p=>[created,...p]); setForm(empty); } catch(e2){ setFormError(errMsg(e2,'Could not create appointment')) } finally{ setSaving(false) }
  }
  const setApptStatus=async(id,status)=>{ try{ const updated=await updateStatus(id,status); setItems(p=>p.map(x=>x.id===id?updated:x)) } catch(e){ setError(errMsg(e,'Update failed')) } }

  return <div className="min-h-screen bg-slate-100 text-slate-900">
    <header className="border-b bg-white"><div className="mx-auto max-w-6xl px-4 py-4"><p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-600">{appConfig.appName}</p><h1 className="text-2xl font-bold">Hospital Appointment Booking (Hook Sync)</h1><p className="text-sm text-slate-500">useEffect + Axios hook sync with loaders and errors.</p></div></header>
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      {error && <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><span>{error}</span><button onClick={reload} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white">Retry</button></div>}
      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
        <section className="rounded-2xl border bg-white p-5 shadow-sm"><h2 className="text-sm font-semibold">Book appointment</h2><form onSubmit={submit} className="mt-4 space-y-3">
          <div><label className="mb-1 block text-xs font-semibold text-slate-600">Patient name</label><input className={field} value={form.patientName} onChange={e=>setForm(p=>({...p,patientName:e.target.value}))} /></div>
          <div><label className="mb-1 block text-xs font-semibold text-slate-600">Phone</label><input className={field} value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))} /></div>
          <div><label className="mb-1 block text-xs font-semibold text-slate-600">Doctor</label><select className={field} value={form.doctorName} onChange={e=>setForm(p=>({...p,doctorName:e.target.value}))}><option value="">Select doctor</option>{doctors.map(d=><option key={d.id} value={d.name}>{d.name} ? {d.specialty}</option>)}</select></div>
          <div><label className="mb-1 block text-xs font-semibold text-slate-600">Date & time</label><input type="datetime-local" className={field} value={form.appointmentDate} onChange={e=>setForm(p=>({...p,appointmentDate:e.target.value}))} /></div>
          <div><label className="mb-1 block text-xs font-semibold text-slate-600">Reason</label><textarea className={field} rows={3} value={form.reason} onChange={e=>setForm(p=>({...p,reason:e.target.value}))} /></div>
          {formError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700 ring-1 ring-rose-200">{formError}</p>}
          <button disabled={saving} className="w-full rounded-lg bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{saving?'Saving...':'Book appointment'}</button>
        </form></section>
        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-sm font-semibold">Appointments</h2><div className="flex gap-2"><input className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" placeholder="Search..." value={q} onChange={e=>setQ(e.target.value)} /><select className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="all">All</option><option value="booked">Booked</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></div></div>
          {loading ? <p className="mt-6 text-sm text-slate-500">Loading appointments...</p> : items.length===0 ? <p className="mt-6 text-sm text-slate-500">No appointments found.</p> : <div className="mt-4 space-y-3">{items.map(a=><article key={a.id} className="rounded-xl border px-4 py-3"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold">{a.patientName}</p><p className="text-xs text-slate-500">{a.phone} ? {a.doctorName}</p></div><span className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-600/15">{a.status}</span></div><p className="mt-1 text-xs text-slate-500">{new Date(a.appointmentDate).toLocaleString()}</p><p className="mt-2 text-sm text-slate-600">{a.reason}</p>{a.status==='booked' && <div className="mt-3 flex gap-2"><button onClick={()=>setApptStatus(a.id,'completed')} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">Complete</button><button onClick={()=>setApptStatus(a.id,'cancelled')} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold">Cancel</button></div>}</article>)}</div>}
        </section>
      </div>
    </main>
  </div>
}
