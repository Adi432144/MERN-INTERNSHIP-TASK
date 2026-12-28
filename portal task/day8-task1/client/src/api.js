import axios from 'axios'
import { appConfig } from './config.js'

const api = axios.create({
  baseURL: appConfig.apiBase,
  headers: { 'Content-Type': 'application/json' },
})

export default api
