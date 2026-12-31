export default function StatsCards({ appointments, doctors }){
  const total = appointments.length
  const booked = appointments.filter(a=>a.status==='booked').length
  const completed = appointments.filter(a=>a.status==='completed').length
  const cards = [
    { label:'Doctors', value: doctors.length, tone:'bg-teal-50 text-teal-700 ring-teal-200' },
    { label:'Total appointments', value: total, tone:'bg-slate-50 text-slate-700 ring-slate-200' },
    { label:'Booked', value: booked, tone:'bg-amber-50 text-amber-700 ring-amber-200' },
    { label:'Completed', value: completed, tone:'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  ]
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(c => (
        <div key={c.label} className={`rounded-2xl p-4 ring-1 ${c.tone}`}>
          <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{c.label}</p>
          <p className="mt-2 text-3xl font-bold">{c.value}</p>
        </div>
      ))}
    </div>
  )
}
