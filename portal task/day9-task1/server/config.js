import 'dotenv/config'

const positiveInt = (value, fallback) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback
}

export function loadConfig(env = process.env) {
  return {
    port: positiveInt(env.PORT, 5000),
    nodeEnv: env.NODE_ENV || 'development',
    logLevel: env.LOG_LEVEL || 'info',
    jsonLimit: env.JSON_LIMIT || '20kb',
    clientOrigin: env.CLIENT_ORIGIN || 'http://localhost:5173',
    appName: env.APP_NAME || 'CareDesk',
    slotMinutes: positiveInt(env.SLOT_MINUTES, 30),
  }
}

export const config = loadConfig()
export default config
