import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../app.js'
import { loadConfig } from '../config.js'

let server, base
const config = loadConfig({ PORT:'0', NODE_ENV:'test', APP_NAME:'CareDesk Dashboard', JSON_LIMIT:'20kb', CLIENT_ORIGIN:'http://localhost:5173' })
const logger = { debug(){}, info(){}, warn(){}, error(){} }
before(async ()=>{ server = createApp({logger, appConfig:config}).listen(0); await new Promise(r=>server.once('listening',r)); base=`http://127.0.0.1:${server.address().port}/api` })
after(()=>server.close())
const req=(p,{method='GET',body}={})=>fetch(base+p,{method,headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)})
const future='2030-06-15T10:00:00.000Z'

test('health and doctors endpoints work', async ()=>{
  let r=await req('/health'); assert.equal(r.status,200); const h=await r.json(); assert.equal(h.app,'CareDesk Dashboard')
  r=await req('/doctors'); assert.equal(r.status,200); const d=await r.json(); assert.equal(d.length,3)
})

test('appointment validation catches bad input', async ()=>{
  const cases = [
    [{}, 400, 'Patient name is required'],
    [{patientName:'A',phone:'03001234567',doctorId:1,appointmentDate:future,reason:'Fever'},400,'Patient name must be at least 2 characters'],
    [{patientName:'Ali Khan',phone:'bad',doctorId:1,appointmentDate:future,reason:'Fever'},400,'Phone number format is invalid'],
    [{patientName:'Ali Khan',phone:'03001234567',doctorId:99,appointmentDate:future,reason:'Fever'},400,'Selected doctor does not exist'],
    [{patientName:'Ali Khan',phone:'03001234567',doctorId:1,appointmentDate:'2020-01-01T10:00:00Z',reason:'Fever'},400,'Appointment date must be in the future'],
    [{patientName:'Ali Khan',phone:'03001234567',doctorId:1,appointmentDate:future,reason:''},400,'Reason is required'],
  ]
  for(const [body,status,message] of cases){ const r=await req('/appointments',{method:'POST',body}); assert.equal(r.status,status); assert.equal((await r.json()).error,message) }
})

test('creates appointment, prevents conflict, updates status', async ()=>{
  const payload={patientName:'Ali Khan',phone:'03001234567',doctorId:1,appointmentDate:future,reason:'Routine checkup'}
  let r=await req('/appointments',{method:'POST',body:payload}); assert.equal(r.status,201); const created=await r.json(); assert.equal(created.status,'booked')
  r=await req('/appointments',{method:'POST',body:{...payload,patientName:'Other'}}); assert.equal(r.status,409)
  r=await req(`/appointments/${created.id}/status`,{method:'PATCH',body:{status:'completed'}}); assert.equal(r.status,200); assert.equal((await r.json()).status,'completed')
  r=await req(`/appointments/${created.id}/status`,{method:'PATCH',body:{status:'bad'}}); assert.equal(r.status,400)
  r=await req('/appointments'); const list=await r.json(); assert.equal(list.length,1)
})

test('unknown route returns 404 JSON', async ()=>{ const r=await req('/nope'); assert.equal(r.status,404); assert.equal((await r.json()).error,'Route not found') })
