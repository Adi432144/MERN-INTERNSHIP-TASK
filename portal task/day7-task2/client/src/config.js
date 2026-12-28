const positiveNumber = (value, fallback) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

/** Frontend settings mapped from Vite env variables — nothing runtime-specific is hardcoded. */
export const appConfig = {
  apiBase: import.meta.env.VITE_API_BASE || '/api',
  apiProxy: import.meta.env.VITE_API_PROXY || 'http://localhost:5000',
  appName: import.meta.env.VITE_APP_NAME || 'Shelfwise Hub',
  searchDebounceMs: positiveNumber(import.meta.env.VITE_SEARCH_DEBOUNCE_MS, 200),
}

export default appConfig
