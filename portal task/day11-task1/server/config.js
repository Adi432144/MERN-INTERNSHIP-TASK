import 'dotenv/config'
const positiveInt=(v,f)=>{const n=Number(v); return Number.isFinite(n)&&n>0?Math.floor(n):f}
export function loadConfig(env=process.env){
  const nodeEnv=env.NODE_ENV||'development'
  return {
    port: positiveInt(env.PORT,5013),
    nodeEnv,
    mongoUri: env.MONGODB_URI || 'mongodb://127.0.0.1:27017/day11_hospital_auth',
    jwtSecret: env.JWT_SECRET || '',
    jwtExpiresIn: env.JWT_EXPIRES_IN || '1h',
    clientOrigin: env.CLIENT_ORIGIN || 'http://localhost:5173',
    cookieSecure: env.COOKIE_SECURE === 'true' || (env.COOKIE_SECURE !== 'false' && nodeEnv === 'production'),
    logLevel: env.LOG_LEVEL || 'info',
    appName: env.APP_NAME || 'CareDesk Auth',
  }
}
export const config = loadConfig();
export function assertSafeConfig(cfg=config){
  if(!cfg.jwtSecret || cfg.jwtSecret.length < 12) throw new Error('JWT_SECRET must be set to a long random value (min 12 chars)')
  if(cfg.nodeEnv==='production' && /change-me|replace-with/i.test(cfg.jwtSecret)) throw new Error('JWT_SECRET must not use a placeholder in production')
}
export default config;
