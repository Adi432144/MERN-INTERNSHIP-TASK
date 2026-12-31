const seedDoctors=()=>[
  {id:1,name:'Dr. Amina Rahman',specialty:'General Medicine',room:'A-101',slots:['09:00','10:00','11:00']},
  {id:2,name:'Dr. Bilal Hussain',specialty:'Pediatrics',room:'B-204',slots:['09:30','10:30','11:30']},
  {id:3,name:'Dr. Sara Iqbal',specialty:'Dermatology',room:'C-310',slots:['13:00','14:00','15:00']},
];
export function createStore(){ const doctors=seedDoctors(); const appointments=[]; let nextId=1; return {
  listDoctors:()=>doctors,
  listAppointments:()=>appointments.map(a=>({...a, doctor: doctors.find(d=>d.id===a.doctorId)||null})),
  createAppointment({patientName,phone,doctorId,appointmentDate,reason}){
    const doctor=doctors.find(d=>d.id===doctorId); if(!doctor) return {error:'Selected doctor does not exist',status:400};
    const dt=new Date(appointmentDate); if(Number.isNaN(dt.getTime())) return {error:'Appointment date is invalid',status:400};
    if(dt.getTime() < Date.now()-60000) return {error:'Appointment date must be in the future',status:400};
    const conflict=appointments.find(a=>a.doctorId===doctorId && a.appointmentDate===dt.toISOString() && a.status!=='cancelled');
    if(conflict) return {error:'That time slot is already booked for this doctor',status:409};
    const appt={id:nextId++, patientName,phone,doctorId,appointmentDate:dt.toISOString(),reason,status:'booked',createdAt:new Date().toISOString()};
    appointments.unshift(appt); return {value:{...appt,doctor}};
  },
  updateStatus(id,status){ const appt=appointments.find(a=>a.id===id); if(!appt) return {error:'Appointment not found',status:404}; appt.status=status; return {value:{...appt, doctor: doctors.find(d=>d.id===appt.doctorId)||null}}; }
}; }
