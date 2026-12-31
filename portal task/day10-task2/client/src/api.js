import axios from 'axios'
import { appConfig } from './config.js'
const http = axios.create({ baseURL: appConfig.apiUrl, headers: { 'Content-Type':'application/json' } })
export const getHealth = () => http.get('/health').then(r=>r.data)
export const getDoctors = () => http.get('/doctors').then(r=>r.data)
export const getAppointments = () => http.get('/appointments').then(r=>r.data)
export const createAppointment = (payload) => http.post('/appointments', payload).then(r=>r.data)
export const updateAppointmentStatus = (id,status) => http.patch(`/appointments/${id}/status`, {status}).then(r=>r.data)
export const errorMessage = (err, fallback) => err?.response?.data?.error || err?.message || fallback
