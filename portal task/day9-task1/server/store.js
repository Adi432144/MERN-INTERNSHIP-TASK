const seedDoctors = () => [
  { id: 1, name: 'Dr. Amina Rahman', specialty: 'General Medicine', room: 'A-101' },
  { id: 2, name: 'Dr. Bilal Hussain', specialty: 'Pediatrics', room: 'B-204' },
  { id: 3, name: 'Dr. Sara Iqbal', specialty: 'Dermatology', room: 'C-310' },
]

export function createStore() {
  const doctors = seedDoctors()
  const appointments = []
  let nextAppointmentId = 1

  return {
    listDoctors: () => doctors,
    getDoctor: (id) => doctors.find((d) => d.id === id) || null,
    listAppointments: () => appointments.map((a) => ({ ...a, doctor: doctors.find((d) => d.id === a.doctorId) || null })),
    createAppointment({ patientName, phone, doctorId, appointmentDate, reason }) {
      const doctor = doctors.find((d) => d.id === doctorId)
      if (!doctor) return { error: 'Selected doctor does not exist', status: 400 }
      const duplicate = appointments.find((a) => a.doctorId === doctorId && a.appointmentDate === appointmentDate)
      if (duplicate) return { error: 'That time slot is already booked for this doctor', status: 409 }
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
      return { value: { ...appointment, doctor } }
    },
  }
}
