const doctors=[{id:1,name:'Dr. Amina Rahman',specialty:'General Medicine'},{id:2,name:'Dr. Bilal Hussain',specialty:'Pediatrics'},{id:3,name:'Dr. Sara Iqbal',specialty:'Dermatology'}];
export function createStore(){ const appointments=[]; let nextId=1; return {
  doctors:()=>doctors,
  list:({q='',status='all'}={})=>{ const term=String(q||'').trim().toLowerCase(); return appointments.filter(a=>{ if(status!=='all' && a.status!==status) return false; if(term && !(a.patientName.toLowerCase().includes(term)||a.doctorName.toLowerCase().includes(term)||a.reason.toLowerCase().includes(term))) return false; return true; }).sort((a,b)=>b.id-a.id); },
  create({patientName,phone,doctorName,appointmentDate,reason}){ const dt=new Date(appointmentDate); const conflict=appointments.find(a=>a.doctorName===doctorName && a.appointmentDate===dt.toISOString() && a.status!=='cancelled'); if(conflict) return {error:'That time slot is already booked for this doctor',status:409}; const a={id:nextId++,patientName,phone,doctorName,appointmentDate:dt.toISOString(),reason,status:'booked',createdAt:new Date().toISOString()}; appointments.unshift(a); return {value:a}; },
  updateStatus(id,status){ const a=appointments.find(x=>x.id===id); if(!a) return {error:'Appointment not found',status:404}; a.status=status; return {value:a}; }
}; }
