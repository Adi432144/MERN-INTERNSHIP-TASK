import { useEffect, useState } from 'react'
import { appConfig } from './config.js'
import { createAppointment, errorMessage, getAppointments, getDoctors, getHealth } from './api.js'

const EMPTY = { patientName: '', phone: '', doctorId: '', appointmentDate: '', reason: '' }
const FIELD = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
const LABEL = 'mb-1 block text-xs font-semibold text-slate-600'

function validate(form) {
  if (!form.patientName.trim()) return 'Patient name is required'
  if (form.patientName.trim().length < 2) return 'Patient name must be at least 2 characters'
  if (!form.phone.trim()) return 'Phone number is required'
  if (!/^[0-9+\-\s()]{7,20}$/.test(form.phone.trim())) return 'Phone number format is invalid'
  if (!form.doctorId) return 'Please select a doctor'
  if (!form.appointmentDate) return 'Appointment date is required'
  const dt = new Date(form.appointmentDate)
  if (Number.isNaN(dt.getTime())) return 'Appointment date is invalid'
  if (dt.getTime() < Date.now() - 60_000) return 'Appointment date must be in the future'
  if (!form.reason.trim()) return 'Reason is required'
  if (form.reason.trim().length < 3) return 'Reason must be at least 3 characters'
  return ''
}

function fmtDate(value) {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
}

export default function App() {
  const [health, setHealth] = useState(null)
  const [doctors, setDoctors] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(EMPTY)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [h, d, a] = await Promise.all([getHealth(), getDoctors(), getAppointments()])
      setHealth(h)
      setDoctors(Array.isArray(d) ? d : [])
      setAppointments(Array.isArray(a) ? a : [])
    } catch (err) {
      setError(errorMessage(err, 'Could not load hospital data'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const update = (field) => (e) => { setForm((p) => ({ ...p, [field]: e.target.value })); if (formError) setFormError('') }

  const submit = async (e) => {
    e.preventDefault()
    const msg = validate(form)
    if (msg) return setFormError(msg)
    setSaving(true)
    setFormError('')
    try {
      const created = await createAppointment({ ...form, doctorId: Number(form.doctorId) })
      setAppointments((prev) => [created, ...prev])
      setForm(EMPTY)
    } catch (err) {
      setFormError(errorMessage(err, 'Could not book the appointment'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-teal-600 uppercase">{appConfig.appName}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Hospital Appointment Booking</h1>
            <p className="mt-1 text-sm text-slate-500">Book a doctor slot with validated input and live API status.</p>
          </div>
          <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${health ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'}`}>
            <span className={`h-2 w-2 rounded-full ${health ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            {health ? `API online · ${health.env}` : 'API offline'}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <span>{error}</span>
            <button type="button" onClick={load} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500">Retry</button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900">Doctors</h2>
              <p className="mt-1 text-xs text-slate-500">Available specialists.</p>
              <div className="mt-4 space-y-2">
                {loading && doctors.length === 0 ? <p className="text-sm text-slate-500">Loading doctors...</p> : doctors.map((d) => (
                  <div key={d.id} className="rounded-xl border border-slate-200 px-3.5 py-3">
                    <p className="text-sm font-semibold text-slate-900">{d.name}</p>
                    <p className="text-xs text-slate-500">{d.specialty} · Room {d.room}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-slate-900">Book appointment</h2>
              <p className="mt-1 text-xs text-slate-500">All fields validated before submit.</p>
              <form onSubmit={submit} noValidate className="mt-4 space-y-3">
                <div><label htmlFor="patientName" className={LABEL}>Patient name</label><input id="patientName" value={form.patientName} onChange={update('patientName')} className={FIELD} /></div>
                <div><label htmlFor="phone" className={LABEL}>Phone number</label><input id="phone" value={form.phone} onChange={update('phone')} placeholder="03001234567" className={FIELD} /></div>
                <div>
                  <label htmlFor="doctorId" className={LABEL}>Doctor</label>
                  <select id="doctorId" value={form.doctorId} onChange={update('doctorId')} className={FIELD}>
                    <option value="">Select a doctor</option>
                    {doctors.map((d) => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}
                  </select>
                </div>
                <div><label htmlFor="appointmentDate" className={LABEL}>Appointment date & time</label><input id="appointmentDate" type="datetime-local" value={form.appointmentDate} onChange={update('appointmentDate')} className={FIELD} /></div>
                <div><label htmlFor="reason" className={LABEL}>Reason</label><textarea id="reason" value={form.reason} onChange={update('reason')} rows={3} className={FIELD} /></div>
                {formError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">{formError}</p>}
                <button type="submit" disabled={saving} className="w-full rounded-lg bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:opacity-60">{saving ? 'Booking...' : 'Book appointment'}</button>
              </form>
            </section>
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Appointments</h2>
                <p className="mt-0.5 text-xs text-slate-500">Newest bookings first.</p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{appointments.length} total</span>
            </div>

            {loading && appointments.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">Loading appointments...</p>
            ) : appointments.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">No appointments booked yet.</div>
            ) : (
              <div className="mt-4 space-y-3">
                {appointments.map((a) => (
                  <article key={a.id} className="rounded-xl border border-slate-200 px-4 py-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{a.patientName}</p>
                        <p className="text-xs text-slate-500">{a.phone}</p>
                      </div>
                      <span className="rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-semibold capitalize text-teal-700 ring-1 ring-teal-600/15">{a.status}</span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-slate-700">{a.doctor?.name} <span className="font-normal text-slate-500">· {a.doctor?.specialty}</span></p>
                    <p className="mt-1 text-xs text-slate-500">{fmtDate(a.appointmentDate)}</p>
                    <p className="mt-2 text-sm text-slate-600">{a.reason}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
