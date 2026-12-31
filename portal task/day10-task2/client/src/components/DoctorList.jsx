export default function DoctorList({ doctors, selectedDoctorId, onSelect }){
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Doctors</h2>
          <p className="mt-1 text-xs text-slate-500">Click a doctor to prefill the booking form.</p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{doctors.length}</span>
      </div>
      <div className="mt-4 space-y-2">
        {doctors.length === 0 ? <p className="text-sm text-slate-500">No doctors loaded.</p> : doctors.map(d => (
          <button type="button" key={d.id} onClick={() => onSelect(d.id)} className={`w-full rounded-xl border px-3.5 py-3 text-left transition ${selectedDoctorId===d.id ? 'border-teal-300 bg-teal-50' : 'border-slate-200 hover:bg-slate-50'}`}>
            <p className="text-sm font-semibold text-slate-900">{d.name}</p>
            <p className="text-xs text-slate-500">{d.specialty} ? Room {d.room}</p>
          </button>
        ))}
      </div>
    </section>
  )
}
