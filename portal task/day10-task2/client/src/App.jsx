import { useEffect, useState } from 'react'
import { appConfig } from './config.js'
import { createAppointment, errorMessage, getAppointments, getDoctors, getHealth, updateAppointmentStatus } from './api.js'
import { validateAppointment } from './utils/validation.js'
import StatsCards from './components/StatsCards.jsx'
import DoctorList from './components/DoctorList.jsx'
import AppointmentForm from './components/AppointmentForm.jsx'
import AppointmentList from './components/AppointmentList.jsx'

const EMPTY = { patientName:'', phone:'', doctorId:'', appointmentDate:'', reason:'' }

export default function App(){
  const [health,setHealth]=useState(null)
  const [doctors,setDoctors]=useState([])
  const [appointments,setAppointments]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [form,setForm]=useState(EMPTY)
  const [formError,setFormError]=useState('')
  const [saving,setSaving]=useState(false)

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [h,d,a] = await Promise.all([getHealth(), getDoctors(), getAppointments()])
      setHealth(h); setDoctors(Array.isArray(d)?d:[]); setAppointments(Array.isArray(a)?a:[])
    } catch(err){ setError(errorMessage(err,'Could not load dashboard data')) }
    finally { setLoading(false) }
  }

  useEffect(()=>{ load() }, [])

  const onChange = (field, value) => { setForm(p=>({...p,[field]:value})); if(formError) setFormError('') }
  const onSelectDoctor = (id) => { setForm(p=>({...p, doctorId:String(id)})); if(formError) setFormError('') }

  const onSubmit = async () => {
    const msg = validateAppointment(form)
    if(msg) return setFormError(msg)
    setSaving(true); setFormError('')
    try {
      const created = await createAppointment({ ...form, doctorId:Number(form.doctorId) })
      setAppointments(prev => [created, ...prev])
      setForm(EMPTY)
    } catch(err){ setFormError(errorMessage(err,'Could not book the appointment')) }
    finally { setSaving(false) }
  }

  const onStatusChange = async (id, status) => {
    try {
      const updated = await updateAppointmentStatus(id, status)
      setAppointments(prev => prev.map(a => a.id===id ? updated : a))
    } catch(err){ setError(errorMessage(err,'Could not update appointment')) }
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-600">{appConfig.appName}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Hospital Appointment Dashboard</h1>
            <p className="mt-1 text-sm text-slate-500">Modular React views with state passed down through components.</p>
          </div>
          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${health ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
            <span className={`h-2 w-2 rounded-full ${health ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            {health ? `API online ? ${health.env}` : 'API offline'}
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><span>{error}</span><button type="button" onClick={load} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500">Retry</button></div>}
        <StatsCards appointments={appointments} doctors={doctors} />
        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          <div className="space-y-6">
            <DoctorList doctors={doctors} selectedDoctorId={Number(form.doctorId)||0} onSelect={onSelectDoctor} />
            <AppointmentForm doctors={doctors} form={form} saving={saving} formError={formError} onChange={onChange} onSubmit={onSubmit} />
          </div>
          <AppointmentList appointments={appointments} loading={loading} onStatusChange={onStatusChange} />
        </div>
      </main>
    </div>
  )
}
