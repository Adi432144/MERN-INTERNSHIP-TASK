import { formatDate } from '../utils/validation.js'
const badge = (status) => status==='completed' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/15' : status==='cancelled' ? 'bg-slate-100 text-slate-600 ring-slate-400/20' : 'bg-teal-50 text-teal-700 ring-teal-600/15'
export default function AppointmentList({ appointments, loading, onStatusChange }){
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div><h2 className="text-sm font-semibold text-slate-900">Appointments</h2><p className="mt-0.5 text-xs text-slate-500">State flows down from App; actions bubble up.</p></div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{appointments.length} total</span>
      </div>
      {loading && appointments.length===0 ? <p className="mt-6 text-sm text-slate-500">Loading appointments...</p> : appointments.length===0 ? <div className="mt-6 rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">No appointments booked yet.</div> : (
        <div className="mt-4 space-y-3">
          {appointments.map(a => (
            <article key={a.id} className="rounded-xl border border-slate-200 px-4 py-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="text-sm font-semibold text-slate-900">{a.patientName}</p><p className="text-xs text-slate-500">{a.phone}</p></div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ${badge(a.status)}`}>{a.status}</span>
              </div>
              <p className="mt-2 text-xs font-semibold text-slate-700">{a.doctor?.name} <span className="font-normal text-slate-500">? {a.doctor?.specialty}</span></p>
              <p className="mt-1 text-xs text-slate-500">{formatDate(a.appointmentDate)}</p>
              <p className="mt-2 text-sm text-slate-600">{a.reason}</p>
              {a.status==='booked' && (
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={()=>onStatusChange(a.id,'completed')} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500">Complete</button>
                  <button type="button" onClick={()=>onStatusChange(a.id,'cancelled')} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-300">Cancel</button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
