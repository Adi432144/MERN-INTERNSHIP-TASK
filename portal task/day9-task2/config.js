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
    appName: env.APP_NAME || 'CareDesk API',
    maxAppointmentsPerDoctorDay: positiveInt(env.MAX_APPOINTMENTS_PER_DOCTOR_DAY, 8),
  }
}

export const config = loadConfig()
export default config
