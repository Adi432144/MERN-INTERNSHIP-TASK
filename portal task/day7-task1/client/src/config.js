export const appConfig = {
  apiBase: import.meta.env.VITE_API_BASE || '/api',
  apiProxy: import.meta.env.VITE_API_PROXY || 'http://localhost:5000',
  appName: import.meta.env.VITE_APP_NAME || 'Shelfwise Library',
}

export default appConfig
