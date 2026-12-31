import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../app.js'
import { loadConfig } from '../config.js'
let server, baseUrl
const config = loadConfig({ PORT:'0', NODE_ENV:'test', APP_NAME:'CareDesk Sync', CLIENT_ORIGIN:'http://localhost:5173', RATE_LIMIT_MAX:'999' })
const logger={debug(){},info(){},warn(){},error(){}}
before(async ()=>{ server=createApp({logger,appConfig:config}).listen(0); await new Promise(r=>server.once('listening',r)); baseUrl=`http://127.0.0.1:${server.address().port}/api` })
after(()=>server.close())
const req=(p,o={})=>fetch(baseUrl+p,{method:o.method||'GET',headers:{'Content-Type':'application/json'},body:o.body?JSON.stringify(o.body):undefined})
const future='2030-06-15T10:00:00.000Z'
test('health and doctors', async ()=>{ let r=await req('/health'); assert.equal(r.status,200); r=await req('/doctors'); const d=await r.json(); assert.equal(d.length,3) })
test('validates appointment input', async ()=>{ const bad=await req('/appointments',{method:'POST',body:{}}); assert.equal(bad.status,400); const badPhone=await req('/appointments',{method:'POST',body:{patientName:'Ali Khan',phone:'x',doctorName:'Dr. Amina Rahman',appointmentDate:future,reason:'Checkup'}}); assert.equal(badPhone.status,400); })
test('creates, lists, filters, updates, blocks conflict', async ()=>{
  let r=await req('/appointments',{method:'POST',body:{patientName:'Ali Khan',phone:'03001234567',doctorName:'Dr. Amina Rahman',appointmentDate:future,reason:'Routine checkup'}}); assert.equal(r.status,201); const created=await r.json();
  r=await req('/appointments',{method:'POST',body:{patientName:'Other',phone:'03001234567',doctorName:'Dr. Amina Rahman',appointmentDate:future,reason:'Conflict'}}); assert.equal(r.status,409);
  r=await req('/appointments?q=Ali'); const list=await r.json(); assert.equal(list.length,1);
  r=await req(`/appointments/${created.id}/status`,{method:'PATCH',body:{status:'completed'}}); assert.equal(r.status,200); assert.equal((await r.json()).status,'completed');
})
test('unknown route 404', async ()=>{ const r=await req('/nope'); assert.equal(r.status,404) })
