import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import mongoose from 'mongoose'
import { Server } from 'socket.io'
import { io as ioClient } from 'socket.io-client'
import { MongoMemoryServer } from 'mongodb-memory-server'
import app from '../app.js'
import Company from '../models/Company.js'
import Contact from '../models/Contact.js'

let mongo, httpServer, io, base

before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri('day4_crm_test'))
  await Contact.init()
  httpServer = createServer(app)
  io = new Server(httpServer)
  app.set('io', io)
  httpServer.listen(0)
  await new Promise((resolve) => httpServer.once('listening', resolve))
  base = `http://127.0.0.1:${httpServer.address().port}/api`
})

after(async () => {
  io.close()
  httpServer.close()
  await mongoose.disconnect()
  await mongo.stop()
})

beforeEach(async () => {
  await Contact.deleteMany({})
  await Company.deleteMany({})
})

const request = (path, method = 'GET', body) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

test('company and contact validations return clear errors', async () => {
  let res = await request('/companies', 'POST', { name: 'A' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Company name must be at least 2 characters')

  res = await request('/contacts', 'POST', { name: 'A', email: 'bad', status: 'unknown' })
  assert.equal(res.status, 400)
  const msg = (await res.json()).error
  assert.match(msg, /Contact name must be at least 2 characters/)
  assert.match(msg, /Email is invalid/)
  assert.match(msg, /Status must be lead, active, or inactive/)

  res = await request('/contacts', 'POST', { name: 'Sara Ali', email: 'sara@example.com', company: new mongoose.Types.ObjectId() })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Selected company does not exist')
})

test('creates relational listings with populated company and prevents duplicate emails', async () => {
  let res = await request('/companies', 'POST', { name: 'Nexora Labs', industry: 'Software' })
  assert.equal(res.status, 201)
  const company = await res.json()

  res = await request('/contacts', 'POST', {
    name: 'Sara Ali',
    email: 'Sara@Example.com',
    phone: '+92 300 1234567',
    company: company._id,
    status: 'active',
  })
  assert.equal(res.status, 201)
  const created = await res.json()
  assert.equal(created.email, 'sara@example.com')
  assert.equal(created.company.name, 'Nexora Labs')

  const list = await (await request('/contacts')).json()
  assert.equal(list.length, 1)
  assert.equal(list[0].company.industry, 'Software')

  res = await request('/contacts', 'POST', {
    name: 'Duplicate User',
    email: 'sara@example.com',
    company: company._id,
  })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'Email already exists')
})

test('updates contact status, deletes contacts, and handles invalid ids', async () => {
  const company = await (await request('/companies', 'POST', { name: 'BrightWave Media' })).json()
  const contact = await (
    await request('/contacts', 'POST', { name: 'Hamza Khan', email: 'hamza@example.com', company: company._id })
  ).json()

  let res = await request(`/contacts/${contact._id}`, 'PATCH', { status: 'active' })
  assert.equal(res.status, 200)
  assert.equal((await res.json()).status, 'active')

  res = await request(`/contacts/${contact._id}`, 'PATCH', { status: 'invalid' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Status must be lead, active, or inactive')

  res = await request('/contacts/not-an-id', 'PATCH', { status: 'active' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid id')

  res = await request(`/contacts/${contact._id}`, 'DELETE')
  assert.equal(res.status, 200)
  assert.equal((await request(`/contacts/${contact._id}`, 'DELETE')).status, 404)
})

test('broadcasts crm:changed over Socket.IO after a mutation', async () => {
  const socket = ioClient(`http://127.0.0.1:${httpServer.address().port}`, { transports: ['websocket'] })
  await new Promise((resolve) => socket.on('connect', resolve))
  const changed = new Promise((resolve) => socket.once('crm:changed', resolve))
  const res = await request('/companies', 'POST', { name: 'Realtime Co' })
  assert.equal(res.status, 201)
  await changed
  socket.disconnect()
})
