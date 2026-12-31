import 'dotenv/config'
const positiveInt=(v,f)=>{const n=Number(v); return Number.isFinite(n)&&n>0?Math.floor(n):f}
export function loadConfig(env=process.env){ return { port:positiveInt(env.PORT,5012), nodeEnv:env.NODE_ENV||'development', logLevel:env.LOG_LEVEL||'info', jsonLimit:env.JSON_LIMIT||'20kb', appName:env.APP_NAME||'CareDesk Dashboard', clientOrigin:env.CLIENT_ORIGIN||'http://localhost:5173' } }
export const config=loadConfig(); export default config;
