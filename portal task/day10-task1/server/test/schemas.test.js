import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { createApp } from '../app.js'
import { loadConfig } from '../config.js'
import Doctor from '../models/Doctor.js'
import Patient from '../models/Patient.js'
import Appointment from '../models/Appointment.js'

let mongod, server, base
const config = loadConfig({ PORT:'0', NODE_ENV:'test', APP_NAME:'CareDesk Schemas', MAX_APPOINTMENTS_PER_DOCTOR_DAY:'2', JSON_LIMIT:'20kb' })
const logger = { debug(){}, info(){}, warn(){}, error(){} }

before(async () => {
  mongod = await MongoMemoryServer.create()
  await mongoose.connect(mongod.getUri())
  server = createApp({ logger, appConfig: config }).listen(0)
  await new Promise((r) => server.once('listening', r))
  base = `http://127.0.0.1:${server.address().port}/api`
})
after(async () => { await mongoose.disconnect(); await mongod.stop(); server.close() })
beforeEach(async () => { await Promise.all([Doctor.deleteMany({}), Patient.deleteMany({}), Appointment.deleteMany({})]) })

const req = (path, { method='GET', body } = {}) => fetch(base+path, { method, headers:{'Content-Type':'application/json'}, body: body===undefined?undefined:JSON.stringify(body) })
const future = (h) => new Date(Date.UTC(2030,5,15,Number(h),0,0)).toISOString()

test('doctor schema validates required/format and exposes virtual label', async () => {
  await assert.rejects(() => Doctor.create({}), /Doctor name is required/)
  await assert.rejects(() => Doctor.create({ name:'A', specialty:'Cardio', room:'A1', email:'a@b.com' }), /Doctor name must be at least 2 characters/)
  await assert.rejects(() => Doctor.create({ name:'Dr A', specialty:'Cardio', room:'A1', email:'bad' }), /Email is invalid/)
  const doc = await Doctor.create({ name:'Dr Amina', specialty:'General Medicine', room:'A-101', email:'amina@example.com' })
  assert.equal(doc.label, 'Dr Amina (General Medicine)')
})

test('patient schema validates and computes age virtual', async () => {
  await assert.rejects(() => Patient.create({ name:'Ali', phone:'123', dob:'2000-01-01' }), /Phone number format is invalid/)
  await assert.rejects(() => Patient.create({ name:'Ali', phone:'03001234567', dob:'2999-01-01' }), /Date of birth must be in the past/)
  const p = await Patient.create({ name:'Ali Khan', phone:'03001234567', dob:'1990-01-01' })
  assert.equal(typeof p.age, 'number')
  assert.ok(p.age > 20)
})

test('appointment API validates input, missing refs, and past date', async () => {
  const res = await req('/appointments', { method:'POST', body:{} })
  assert.equal(res.status, 400)
  assert.match((await res.json()).error, /required/)

  const p = await Patient.create({ name:'Ali Khan', phone:'03001234567', dob:'1990-01-01' })
  const d = await Doctor.create({ name:'Dr Amina', specialty:'General', room:'A-1', email:'a@ex.com' })

  let r = await req('/appointments', { method:'POST', body:{ patient:p._id, doctor:d._id, appointmentDate:'not-a-date', reason:'Checkup' } })
  assert.equal(r.status, 400)
  r = await req('/appointments', { method:'POST', body:{ patient:p._id, doctor:d._id, appointmentDate:'2020-01-01T10:00:00Z', reason:'Checkup' } })
  assert.equal(r.status, 400)
  r = await req('/appointments', { method:'POST', body:{ patient:new mongoose.Types.ObjectId(), doctor:d._id, appointmentDate:future('09'), reason:'Checkup' } })
  assert.equal(r.status, 400)
  assert.equal((await r.json()).error, 'Selected patient does not exist')
})

test('creates appointments, blocks duplicate slot/capacity, updates status', async () => {
  const p = await Patient.create({ name:'Ali Khan', phone:'03001234567', dob:'1990-01-01' })
  const d = await Doctor.create({ name:'Dr Amina', specialty:'General', room:'A-1', email:'a@ex.com' })

  let r = await req('/appointments', { method:'POST', body:{ patient:p._id, doctor:d._id, appointmentDate:future('09'), reason:'Routine checkup' } })
  assert.equal(r.status, 201)
  const created = await r.json()
  assert.equal(created.doctor.name, 'Dr Amina')
  assert.equal(created.patient.name, 'Ali Khan')
  assert.equal(created.status, 'booked')

  // duplicate slot (same doctor+time) should fail (index / our logic)
  r = await req('/appointments', { method:'POST', body:{ patient:p._id, doctor:d._id, appointmentDate:future('09'), reason:'Another' } })
  assert.ok([400,409].includes(r.status))

  // second slot ok, third exceeds day capacity (max 2)
  r = await req('/appointments', { method:'POST', body:{ patient:p._id, doctor:d._id, appointmentDate:future('10'), reason:'Follow up' } })
  assert.equal(r.status, 201)
  r = await req('/appointments', { method:'POST', body:{ patient:p._id, doctor:d._id, appointmentDate:future('11'), reason:'Extra' } })
  assert.equal(r.status, 409)

  // status update
  r = await req(`/appointments/${created._id}/status`, { method:'PATCH', body:{ status:'completed' } })
  assert.equal(r.status, 200)
  assert.equal((await r.json()).status, 'completed')

  r = await req(`/appointments/${created._id}/status`, { method:'PATCH', body:{ status:'bad' } })
  assert.equal(r.status, 400)
})
