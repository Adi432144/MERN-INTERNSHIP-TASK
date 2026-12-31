import 'dotenv/config'
const num=(v,f)=>{const n=Number(v); return Number.isFinite(n)&&n>0?Math.floor(n):f}
export function loadConfig(env=process.env){ return { port:num(env.PORT,5014), nodeEnv:env.NODE_ENV||'development', logLevel:env.LOG_LEVEL||'info', appName:env.APP_NAME||'CareDesk Sync', clientOrigin:env.CLIENT_ORIGIN||'http://localhost:5173', rateLimitMax:num(env.RATE_LIMIT_MAX,120) } }
export const config=loadConfig(); export default config;
