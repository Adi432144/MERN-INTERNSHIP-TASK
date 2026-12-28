import 'dotenv/config'

const positiveInt = (value, fallback) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback
}

/**
 * All configurable server settings live here. Nothing security-sensitive is
 * hardcoded in routes or middleware; production supplies env variables.
 */
export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development'
  const isProduction = nodeEnv === 'production'
  const jwtSecret = env.JWT_SECRET || (isProduction ? '' : 'dev-only-insecure-secret')

  if (isProduction && (!jwtSecret || jwtSecret.length < 16)) {
    throw new Error('JWT_SECRET must be set to at least 16 characters in production')
  }

  return {
    port: positiveInt(env.PORT, 5000),
    nodeEnv,
    logLevel: env.LOG_LEVEL || 'info',
    mongoUri: env.MONGODB_URI || 'mongodb://127.0.0.1:27017/day7_library_auth',
    jwtSecret: jwtSecret || 'dev-only-insecure-secret',
    jwtExpiresIn: env.JWT_EXPIRES_IN || '7d',
    cookieName: env.COOKIE_NAME || 'token',
    cookieMaxAgeMs: positiveInt(env.COOKIE_MAX_AGE_MS, 7 * 24 * 60 * 60 * 1000),
    cookieSecure: isProduction,
    bcryptRounds: positiveInt(env.BCRYPT_ROUNDS, 10),
    clientOrigin: env.CLIENT_ORIGIN || 'http://localhost:5173',
    jsonLimit: env.JSON_LIMIT || '20kb',
  }
}

export const config = loadConfig()

export default config
