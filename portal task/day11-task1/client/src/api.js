import axios from 'axios'
import { appConfig } from './config.js'
export const http = axios.create({ baseURL: appConfig.apiUrl, withCredentials:true, headers:{'Content-Type':'application/json'} })
export const api = {
  register: (p)=>http.post('/auth/register',p).then(r=>r.data),
  login: (p)=>http.post('/auth/login',p).then(r=>r.data),
  logout: ()=>http.post('/auth/logout').then(r=>r.data),
  me: ()=>http.get('/auth/me').then(r=>r.data),
  listAppointments: ()=>http.get('/appointments').then(r=>r.data),
  createAppointment: (p)=>http.post('/appointments',p).then(r=>r.data),
  updateStatus: (id,status)=>http.patch(`/appointments/${id}/status`,{status}).then(r=>r.data),
}
export const errMsg=(e,f)=>e?.response?.data?.error || e?.message || f
