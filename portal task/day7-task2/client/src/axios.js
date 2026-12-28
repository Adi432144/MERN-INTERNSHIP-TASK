import axios from 'axios'
import { appConfig } from './config.js'

const http = axios.create({
  baseURL: appConfig.apiBase,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

export const errorMessage = (err, fallback) => err?.response?.data?.error || err?.message || fallback

export default http
