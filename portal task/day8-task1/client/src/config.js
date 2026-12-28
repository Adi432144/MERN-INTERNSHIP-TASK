/** Frontend settings mapped from Vite env variables. */
export const appConfig = {
  apiBase: import.meta.env.VITE_API_BASE || '/api',
  apiProxy: import.meta.env.VITE_API_PROXY || 'http://localhost:5000',
  socketUrl: import.meta.env.VITE_SOCKET_URL || '',
  appName: import.meta.env.VITE_APP_NAME || 'Shelfwise CRM',
}

export default appConfig
