import 'dotenv/config'

const positiveInt = (value, fallback) => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback
}

export function loadConfig(env = process.env) {
  return {
    port: positiveInt(env.PORT, 5010),
    nodeEnv: env.NODE_ENV || 'development',
    logLevel: env.LOG_LEVEL || 'info',
    jsonLimit: env.JSON_LIMIT || '20kb',
    mongoUri: env.MONGODB_URI || 'mongodb://127.0.0.1:27017/day10_hospital',
    appName: env.APP_NAME || 'CareDesk Schemas',
    maxPerDoctorDay: positiveInt(env.MAX_APPOINTMENTS_PER_DOCTOR_DAY, 8),
  }
}

export const config = loadConfig()
export default config
