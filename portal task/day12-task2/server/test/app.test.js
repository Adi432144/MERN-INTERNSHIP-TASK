import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../app.js'
import { loadConfig } from '../config.js'
let server, base
const config = loadConfig({ PORT:'0', NODE_ENV:'test', APP_NAME:'CareDesk Prod', CLIENT_ORIGIN:'http://localhost:5173' })
const logger={debug(){},info(){},warn(){},error(){}}
before(async ()=>{ server=createApp({logger,appConfig:config}).listen(0); await new Promise(r=>server.once('listening',r)); base=`http://127.0.0.1:${server.address().port}/api` })
after(()=>server.close())
const req=(p,o={})=>fetch(base+p,{method:o.method||'GET',headers:{'Content-Type':'application/json'},body:o.body?JSON.stringify(o.body):undefined})
const future='2030-06-15T10:00:00.000Z'
test('health and doctors', async ()=>{ let r=await req('/health'); assert.equal(r.status,200); r=await req('/doctors'); assert.equal((await r.json()).length,3) })
test('validates and creates appointment', async ()=>{
  let r=await req('/appointments',{method:'POST',body:{}}); assert.equal(r.status,400)
  r=await req('/appointments',{method:'POST',body:{patientName:'Ali Khan',phone:'03001234567',doctorId:1,appointmentDate:future,reason:'Checkup'}}); assert.equal(r.status,201)
  r=await req('/appointments',{method:'POST',body:{patientName:'Ali Khan',phone:'03001234567',doctorId:1,appointmentDate:future,reason:'Checkup'}}); assert.equal(r.status,409)
})
test('unknown route 404', async ()=>{ const r=await req('/nope'); assert.equal(r.status,404) })
