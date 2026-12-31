import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import request from 'supertest'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { createApp } from '../app.js'
import { loadConfig } from '../config.js'
import Doctor from '../models/Doctor.js'
import Appointment from '../models/Appointment.js'

let mongod, app
const config = loadConfig({ PORT:'0', NODE_ENV:'test', MONGODB_URI:'x', CLIENT_ORIGIN:'http://localhost:5173', APP_NAME:'CareDesk CRM' })
const logger={debug(){},info(){},warn(){},error(){}}
before(async ()=>{ mongod=await MongoMemoryServer.create(); await mongoose.connect(mongod.getUri()); app=createApp({logger,appConfig:config, io:{emit(){}}}) })
after(async ()=>{ await mongoose.disconnect(); await mongod.stop() })
beforeEach(async ()=>{ await Promise.all([Doctor.deleteMany({}), Appointment.deleteMany({})]) })

const future='2030-06-15T10:00:00.000Z'

test('creates doctor and appointment (relational populate)', async ()=>{
  const d = await request(app).post('/api/doctors').send({name:'Dr. Amina', specialty:'General Medicine', room:'A-101'})
  assert.equal(d.status,201)
  const a = await request(app).post('/api/appointments').send({patientName:'Ali Khan',phone:'03001234567',doctor:d.body._id,appointmentDate:future,reason:'Checkup'})
  assert.equal(a.status,201)
  assert.equal(a.body.doctor.name,'Dr. Amina')
  const list = await request(app).get('/api/appointments')
  assert.equal(list.status,200)
  assert.equal(list.body.length,1)
  assert.equal(list.body[0].doctor.specialty,'General Medicine')
})

test('validates input and blocks conflicts/invalid refs', async ()=>{
  const d = await Doctor.create({name:'Dr. Amina', specialty:'General', room:'A-1'})
  let r = await request(app).post('/api/appointments').send({})
  assert.equal(r.status,400)
  r = await request(app).post('/api/appointments').send({patientName:'Ali',phone:'bad',doctor:d._id,appointmentDate:future,reason:'Checkup'})
  assert.equal(r.status,400)
  r = await request(app).post('/api/appointments').send({patientName:'Ali Khan',phone:'03001234567',doctor:new mongoose.Types.ObjectId(),appointmentDate:future,reason:'Checkup'})
  assert.equal(r.status,400)
  r = await request(app).post('/api/appointments').send({patientName:'Ali Khan',phone:'03001234567',doctor:d._id,appointmentDate:future,reason:'Checkup'})
  assert.equal(r.status,201)
  r = await request(app).post('/api/appointments').send({patientName:'Other',phone:'03001234567',doctor:d._id,appointmentDate:future,reason:'Checkup'})
  assert.equal(r.status,409)
})

test('updates status and filters', async ()=>{
  const d = await Doctor.create({name:'Dr. Amina', specialty:'General', room:'A-1'})
  const a = await request(app).post('/api/appointments').send({patientName:'Ali Khan',phone:'03001234567',doctor:d._id,appointmentDate:future,reason:'Checkup'})
  const id=a.body._id
  let r = await request(app).patch(`/api/appointments/${id}/status`).send({status:'completed'})
  assert.equal(r.status,200)
  assert.equal(r.body.status,'completed')
  r = await request(app).get('/api/appointments?status=completed')
  assert.equal(r.body.length,1)
  r = await request(app).get('/api/appointments?status=booked')
  assert.equal(r.body.length,0)
})
