import axios from 'axios'
const http=axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', headers:{'Content-Type':'application/json'} })
export const listDoctors=()=>http.get('/doctors').then(r=>r.data)
export const createDoctor=(p)=>http.post('/doctors',p).then(r=>r.data)
export const listAppointments=(params={})=>http.get('/appointments',{params}).then(r=>r.data)
export const createAppointment=(p)=>http.post('/appointments',p).then(r=>r.data)
export const updateStatus=(id,status)=>http.patch(`/appointments/${id}/status`,{status}).then(r=>r.data)
export const errMsg=(e,f='Request failed')=>e?.response?.data?.error || e?.message || f
