import 'dotenv/config'

const positiveInt = (value, fallback) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback
}

export function loadConfig(env = process.env) {
  const rawOrigins = env.CLIENT_ORIGIN || 'http://localhost:5173'
  const origins = rawOrigins
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)

  return {
    port: positiveInt(env.PORT, 5000),
    nodeEnv: env.NODE_ENV || 'development',
    logLevel: env.LOG_LEVEL || 'info',
    jsonLimit: env.JSON_LIMIT || '20kb',
    clientOrigins: origins.length ? origins : ['http://localhost:5173'],
    appName: env.APP_NAME || 'Shelfwise Catalogue',
  }
}

export const config = loadConfig()
export default config
