import axios from 'axios'

// In production VITE_API_URL points at the deployed Render API.
// Locally it is empty, so Axios uses the same-origin "/api" path via the Vite proxy.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

export default api
