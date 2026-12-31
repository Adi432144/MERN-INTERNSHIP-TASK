import 'dotenv/config'
const num=(v,f)=>{const n=Number(v); return Number.isFinite(n)&&n>0?Math.floor(n):f}
export function loadConfig(env=process.env){ const origins=String(env.CLIENT_ORIGIN||'http://localhost:5173').split(',').map(s=>s.trim()).filter(Boolean); return { port:num(env.PORT,5016), nodeEnv:env.NODE_ENV||'development', logLevel:env.LOG_LEVEL||'info', appName:env.APP_NAME||'CareDesk Prod', clientOrigins:origins } }
export const config=loadConfig(); export default config;
