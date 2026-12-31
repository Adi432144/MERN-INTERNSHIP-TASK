import 'dotenv/config'
const num=(v,f)=>{const n=Number(v); return Number.isFinite(n)&&n>0?Math.floor(n):f}
export function loadConfig(env=process.env){ return { port:num(env.PORT,5015), nodeEnv:env.NODE_ENV||'development', mongoUri:env.MONGODB_URI||'mongodb://127.0.0.1:27017/day12_hospital_crm', clientOrigin:env.CLIENT_ORIGIN||'http://localhost:5173', appName:env.APP_NAME||'CareDesk CRM', logLevel:env.LOG_LEVEL||'info' } }
export const config=loadConfig(); export default config;
