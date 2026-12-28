const seedDoctors = () => [
  { id: 1, name: 'Dr. Amina Rahman', specialty: 'General Medicine', room: 'A-101' },
  { id: 2, name: 'Dr. Bilal Hussain', specialty: 'Pediatrics', room: 'B-204' },
  { id: 3, name: 'Dr. Sara Iqbal', specialty: 'Dermatology', room: 'C-310' },
]

const dayKey = (iso) => iso.slice(0, 10)

export function createStore({ maxAppointmentsPerDoctorDay = 8 } = {}) {
  const doctors = seedDoctors()
  const appointments = []
  let nextAppointmentId = 1

  const doctorById = (id) => doctors.find((d) => d.id === id) || null
  const withDoctor = (a) => ({ ...a, doctor: doctorById(a.doctorId) })

  return {
    listDoctors: () => doctors,
    getDoctor: (id) => doctorById(id),
    listAppointments: () => appointments.map(withDoctor),
    getAppointment: (id) => {
      const found = appointments.find((a) => a.id === id)
      return found ? withDoctor(found) : null
    },
    createAppointment({ patientName, phone, doctorId, appointmentDate, reason }) {
      const doctor = doctorById(doctorId)
      if (!doctor) return { error: 'Selected doctor does not exist', status: 400 }
      const slotConflict = appointments.find((a) => a.doctorId === doctorId && a.appointmentDate === appointmentDate && a.status !== 'cancelled')
      if (slotConflict) return { error: 'That time slot is already booked for this doctor', status: 409 }
      const day = dayKey(appointmentDate)
      const dayCount = appointments.filter((a) => a.doctorId === doctorId && dayKey(a.appointmentDate) === day && a.status !== 'cancelled').length
      if (dayCount >= maxAppointmentsPerDoctorDay) return { error: 'Doctor has no capacity left for that day', status: 409 }
      const appointment = {
        id: nextAppointmentId++,
        patientName,
        phone,
        doctorId,
        appointmentDate,
        reason,
        status: 'booked',
        createdAt: new Date().toISOString(),
      }
      appointments.unshift(appointment)
      return { value: withDoctor(appointment) }
    },
    updateStatus(id, status) {
      const appointment = appointments.find((a) => a.id === id)
      if (!appointment) return { error: 'Appointment not found', status: 404 }
      appointment.status = status
      return { value: withDoctor(appointment) }
    },
  }
}
