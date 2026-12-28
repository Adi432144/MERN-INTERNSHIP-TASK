const bad = (message) => Object.assign(new Error(message), { status: 400 })

function ensureObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad('Request body must be a JSON object')
}

function requiredText(value, label, min, max) {
  if (value === undefined || value === null) throw bad(`${label} is required`)
  if (typeof value !== 'string') throw bad(`${label} must be a string`)
  const text = value.trim()
  if (!text) throw bad(`${label} is required`)
  if (text.length < min) throw bad(`${label} must be at least ${min} characters`)
  if (text.length > max) throw bad(`${label} must be ${max} characters or fewer`)
  return text
}

export function validateAppointment(body) {
  ensureObject(body)
  const patientName = requiredText(body.patientName, 'Patient name', 2, 80)
  const phone = requiredText(body.phone, 'Phone number', 7, 20)
  if (!/^[0-9+\-\s()]+$/.test(phone)) throw bad('Phone number format is invalid')

  if (body.doctorId === undefined || body.doctorId === null || body.doctorId === '') throw bad('Doctor is required')
  const doctorId = typeof body.doctorId === 'number' ? body.doctorId : Number(body.doctorId)
  if (!Number.isInteger(doctorId) || doctorId < 1) throw bad('Doctor must be a valid id')

  if (body.appointmentDate === undefined || body.appointmentDate === null) throw bad('Appointment date is required')
  if (typeof body.appointmentDate !== 'string') throw bad('Appointment date must be a string')
  const appointmentDate = body.appointmentDate.trim()
  if (!appointmentDate) throw bad('Appointment date is required')
  const parsed = new Date(appointmentDate)
  if (Number.isNaN(parsed.getTime())) throw bad('Appointment date is invalid')
  if (parsed.getTime() < Date.now() - 60_000) throw bad('Appointment date must be in the future')

  const reason = requiredText(body.reason, 'Reason', 3, 200)
  return { patientName, phone, doctorId, appointmentDate: parsed.toISOString(), reason }
}

export function validateStatusUpdate(body) {
  ensureObject(body)
  const status = requiredText(body.status, 'Status', 3, 20).toLowerCase()
  const allowed = ['booked', 'completed', 'cancelled']
  if (!allowed.includes(status)) throw bad(`Status must be one of: ${allowed.join(', ')}`)
  return { status }
}
