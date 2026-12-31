import { validateAppointment } from '../utils/validation.js'
const FIELD='w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100'
const LABEL='mb-1 block text-xs font-semibold text-slate-600'

export default function AppointmentForm({ doctors, form, saving, formError, onChange, onSubmit }){
  const localError = formError
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-900">Book appointment</h2>
      <p className="mt-1 text-xs text-slate-500">Modular form component with client-side validation.</p>
      <form className="mt-4 space-y-3" onSubmit={(e)=>{ e.preventDefault(); onSubmit(); }} noValidate>
        <div><label htmlFor="patientName" className={LABEL}>Patient name</label><input id="patientName" className={FIELD} value={form.patientName} onChange={e=>onChange('patientName', e.target.value)} /></div>
        <div><label htmlFor="phone" className={LABEL}>Phone number</label><input id="phone" className={FIELD} value={form.phone} onChange={e=>onChange('phone', e.target.value)} placeholder="03001234567" /></div>
        <div>
          <label htmlFor="doctorId" className={LABEL}>Doctor</label>
          <select id="doctorId" className={FIELD} value={form.doctorId} onChange={e=>onChange('doctorId', e.target.value)}>
            <option value="">Select a doctor</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name} ? {d.specialty}</option>)}
          </select>
        </div>
        <div><label htmlFor="appointmentDate" className={LABEL}>Appointment date & time</label><input id="appointmentDate" type="datetime-local" className={FIELD} value={form.appointmentDate} onChange={e=>onChange('appointmentDate', e.target.value)} /></div>
        <div><label htmlFor="reason" className={LABEL}>Reason</label><textarea id="reason" rows={3} className={FIELD} value={form.reason} onChange={e=>onChange('reason', e.target.value)} /></div>
        {localError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 ring-1 ring-rose-200">{localError}</p>}
        <button type="submit" disabled={saving} className="w-full rounded-lg bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-teal-500 disabled:opacity-60">{saving ? 'Booking...' : 'Book appointment'}</button>
      </form>
    </section>
  )
}
