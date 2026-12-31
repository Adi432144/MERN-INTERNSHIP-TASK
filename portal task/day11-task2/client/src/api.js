import axios from 'axios'
import { appConfig } from './config.js'
const http = axios.create({ baseURL: appConfig.apiUrl, timeout: 10000, headers:{'Content-Type':'application/json'} })
export const fetchAppointments = async ({q='',status='all',signal}={}) => (await http.get('/appointments',{ params:{q,status}, signal })).data
export const fetchDoctors = async () => (await http.get('/doctors')).data
export const createAppointment = async (payload) => (await http.post('/appointments', payload)).data
export const updateStatus = async (id,status) => (await http.patch(`/appointments/${id}/status`, {status})).data
export const errMsg = (e,f='Something went wrong') => e?.response?.data?.error || e?.message || f
