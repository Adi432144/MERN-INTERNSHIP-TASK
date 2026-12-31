import axios from 'axios'
import { appConfig } from './config.js'
const http = axios.create({ baseURL: appConfig.apiUrl, timeout:10000, headers:{'Content-Type':'application/json'} })
export const getHealth=()=>http.get('/health').then(r=>r.data)
export const getDoctors=()=>http.get('/doctors').then(r=>r.data)
export const getAppointments=()=>http.get('/appointments').then(r=>r.data)
export const createAppointment=(p)=>http.post('/appointments',p).then(r=>r.data)
export const errMsg=(e,f='Request failed')=>e?.response?.data?.error || e?.message || f
