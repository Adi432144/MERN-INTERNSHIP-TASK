import 'dotenv/config'

const positiveInt = (value, fallback) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback
}

/** Every server setting is read from env with safe local defaults. */
export function loadConfig(env = process.env) {
  return {
    port: positiveInt(env.PORT, 5000),
    nodeEnv: env.NODE_ENV || 'development',
    logLevel: env.LOG_LEVEL || 'info',
    jsonLimit: env.JSON_LIMIT || '20kb',
    mongoUri: env.MONGODB_URI || 'mongodb://127.0.0.1:27017/day8_library_crm',
    clientOrigin: env.CLIENT_ORIGIN || 'http://localhost:5173',
  }
}

export const config = loadConfig()
export default config
