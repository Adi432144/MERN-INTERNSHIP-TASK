export function validateAppointment(form){
  const name = String(form.patientName||'').trim()
  const phone = String(form.phone||'').trim()
  const reason = String(form.reason||'').trim()
  if(!name) return 'Patient name is required'
  if(name.length < 2) return 'Patient name must be at least 2 characters'
  if(!phone) return 'Phone number is required'
  if(!/^[0-9+\-\s()]{7,20}$/.test(phone)) return 'Phone number format is invalid'
  if(!form.doctorId) return 'Please select a doctor'
  if(!form.appointmentDate) return 'Appointment date is required'
  const dt = new Date(form.appointmentDate)
  if(Number.isNaN(dt.getTime())) return 'Appointment date is invalid'
  if(dt.getTime() < Date.now() - 60000) return 'Appointment date must be in the future'
  if(!reason) return 'Reason is required'
  if(reason.length < 3) return 'Reason must be at least 3 characters'
  return ''
}
export function formatDate(value){ const d=new Date(value); if(Number.isNaN(d.getTime())) return value; return d.toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'}) }
