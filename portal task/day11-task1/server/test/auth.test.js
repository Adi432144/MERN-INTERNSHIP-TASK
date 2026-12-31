import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import request from 'supertest'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { createApp } from '../app.js'
import { loadConfig } from '../config.js'
import User from '../models/User.js'
import Appointment from '../models/Appointment.js'

let mongod, app
const config = loadConfig({ PORT:'0', NODE_ENV:'test', MONGODB_URI:'x', JWT_SECRET:'test-secret-123456', JWT_EXPIRES_IN:'1h', CLIENT_ORIGIN:'http://localhost:5173', COOKIE_SECURE:'false', APP_NAME:'CareDesk Auth' })
const logger={debug(){},info(){},warn(){},error(){}}

before(async ()=>{ mongod=await MongoMemoryServer.create(); await mongoose.connect(mongod.getUri()); app=createApp({logger,appConfig:config}) })
after(async ()=>{ await mongoose.disconnect(); await mongod.stop() })
beforeEach(async ()=>{ await Promise.all([User.deleteMany({}), Appointment.deleteMany({})]) })

const agent=()=>request.agent(app)

test('register/login/me/logout flow sets httpOnly cookie', async ()=>{
  const a=agent()
  const reg = await a.post('/api/auth/register').send({name:'Nurse Joy', email:'joy@example.com', password:'Password123!'})
  assert.equal(reg.status,201)
  assert.equal(reg.body.user.email,'joy@example.com')
  const cookies = reg.headers['set-cookie'] || []
  assert.ok(cookies.some(c=>c.toLowerCase().includes('httponly')))
  assert.ok(cookies.some(c=>c.startsWith('token=')))

  const me = await a.get('/api/auth/me')
  assert.equal(me.status,200)
  assert.equal(me.body.user.name,'Nurse Joy')

  const out = await a.post('/api/auth/logout')
  assert.equal(out.status,200)
  const me2 = await a.get('/api/auth/me')
  assert.equal(me2.status,401)
})

test('rejects invalid register/login input and wrong credentials', async ()=>{
  const a=agent()
  let r = await a.post('/api/auth/register').send({name:'A',email:'bad',password:'short'})
  assert.equal(r.status,400)
  r = await a.post('/api/auth/register').send({name:'Nurse Joy',email:'joy@example.com',password:'Password123!'})
  assert.equal(r.status,201)
  r = await a.post('/api/auth/register').send({name:'Nurse Joy2',email:'joy@example.com',password:'Password123!'})
  assert.equal(r.status,409)
  r = await agent().post('/api/auth/login').send({email:'joy@example.com',password:'wrongpass'})
  assert.equal(r.status,401)
})

test('protected appointment routes require auth and validate input', async ()=>{
  const anon=agent()
  let r = await anon.get('/api/appointments')
  assert.equal(r.status,401)

  const a=agent()
  await a.post('/api/auth/register').send({name:'Nurse Joy',email:'joy2@example.com',password:'Password123!'})

  r = await a.post('/api/appointments').send({})
  assert.equal(r.status,400)

  r = await a.post('/api/appointments').send({patientName:'Ali',phone:'bad',doctorName:'Dr A',appointmentDate:'2030-06-15T10:00:00Z',reason:'Checkup'})
  assert.equal(r.status,400)

  r = await a.post('/api/appointments').send({patientName:'Ali Khan',phone:'03001234567',doctorName:'Dr Amina',appointmentDate:'2030-06-15T10:00:00Z',reason:'Routine checkup'})
  assert.equal(r.status,201)
  const id = r.body._id

  r = await a.get('/api/appointments')
  assert.equal(r.status,200)
  assert.equal(r.body.length,1)

  r = await a.patch(`/api/appointments/${id}/status`).send({status:'completed'})
  assert.equal(r.status,200)
  assert.equal(r.body.status,'completed')
})
