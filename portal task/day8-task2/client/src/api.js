import axios from 'axios'
import { appConfig } from './config.js'

const http = axios.create({
  baseURL: appConfig.apiUrl,
  headers: { 'Content-Type': 'application/json' },
})

export const getHealth = () => http.get('/health').then((res) => res.data)
export const getBooks = (search = '') => http.get('/books', { params: search ? { search } : {} }).then((res) => res.data)
export const createBook = (payload) => http.post('/books', payload).then((res) => res.data)
export const errorMessage = (err, fallback) => err?.response?.data?.error || err?.message || fallback

export default http
