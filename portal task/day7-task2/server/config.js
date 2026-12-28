import 'dotenv/config'

const positiveInt = (value, fallback) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback
}

const positiveNumber = (value, fallback) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

/** Every server setting comes from env with safe local defaults. */
export function loadConfig(env = process.env) {
  return {
    port: positiveInt(env.PORT, 5000),
    nodeEnv: env.NODE_ENV || 'development',
    logLevel: env.LOG_LEVEL || 'info',
    jsonLimit: env.JSON_LIMIT || '20kb',
    borrowDays: positiveInt(env.BORROW_DAYS, 14),
    finePerDay: positiveNumber(env.FINE_PER_DAY, 0.5),
    maxCopies: positiveInt(env.MAX_COPIES, 500),
    clientOrigin: env.CLIENT_ORIGIN || 'http://localhost:5173',
  }
}

export const config = loadConfig()
export default config
