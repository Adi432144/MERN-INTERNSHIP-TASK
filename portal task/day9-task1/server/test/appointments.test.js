import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../app.js'
import { loadConfig } from '../config.js'

let server, base
const config = loadConfig({ PORT: '0', NODE_ENV: 'test', APP_NAME: 'CareDesk', SLOT_MINUTES: '20', JSON_LIMIT: '20kb' })
const logger = { debug() {}, info() {}, warn() {}, error() {} }

before(async () => {
  server = createApp({ logger, appConfig: config }).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}/api`
})

after(() => server.close())

const request = (path, { method = 'GET', body } = {}) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })

const future = '2030-06-15T10:00:00.000Z'

test('config maps env values with safe defaults', () => {
  assert.equal(config.appName, 'CareDesk')
  assert.equal(config.slotMinutes, 20)
  const fallback = loadConfig({})
  assert.equal(fallback.port, 5000)
  assert.equal(fallback.slotMinutes, 30)
  assert.equal(fallback.appName, 'CareDesk')
})

test('health and doctors endpoints respond', async () => {
  let res = await request('/health')
  const health = await res.json()
  assert.equal(res.status, 200)
  assert.equal(health.status, 'ok')
  assert.equal(health.app, 'CareDesk')
  assert.equal(health.slotMinutes, 20)

  res = await request('/doctors')
  const doctors = await res.json()
  assert.equal(res.status, 200)
  assert.equal(doctors.length, 3)
  assert.equal(doctors[0].name, 'Dr. Amina Rahman')
})

test('appointment creation validates empty, wrong-type, invalid and past-date input', async () => {
  const badCases = [
    [{}, 'Patient name is required'],
    [{ patientName: 42, phone: '1234567', doctorId: 1, appointmentDate: future, reason: 'Fever' }, 'Patient name must be a string'],
    [{ patientName: 'A', phone: '1234567', doctorId: 1, appointmentDate: future, reason: 'Fever' }, 'Patient name must be at least 2 characters'],
    [{ patientName: 'Ali Khan', phone: 'abcdefg', doctorId: 1, appointmentDate: future, reason: 'Fever' }, 'Phone number format is invalid'],
    [{ patientName: 'Ali Khan', phone: '03001234567', doctorId: 99, appointmentDate: future, reason: 'Fever' }, 'Selected doctor does not exist'],
    [{ patientName: 'Ali Khan', phone: '03001234567', doctorId: 'x', appointmentDate: future, reason: 'Fever' }, 'Doctor must be a valid id'],
    [{ patientName: 'Ali Khan', phone: '03001234567', doctorId: 1, appointmentDate: 'not-a-date', reason: 'Fever' }, 'Appointment date is invalid'],
    [{ patientName: 'Ali Khan', phone: '03001234567', doctorId: 1, appointmentDate: '2020-01-01T10:00:00.000Z', reason: 'Fever' }, 'Appointment date must be in the future'],
    [{ patientName: 'Ali Khan', phone: '03001234567', doctorId: 1, appointmentDate: future, reason: '' }, 'Reason is required'],
    [{ patientName: 'Ali Khan', phone: '03001234567', doctorId: 1, appointmentDate: future, reason: 'x'.repeat(201) }, 'Reason must be 200 characters or fewer'],
    [[], 'Request body must be a JSON object'],
  ]

  for (const [body, message] of badCases) {
    const res = await request('/appointments', { method: 'POST', body })
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.equal((await res.json()).error, message)
  }

  let res = await request('/appointments', { method: 'POST', body: '{"patientName":' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid JSON body')
})

test('creates appointments, prevents double-booking, and lists joined records', async () => {
  const payload = { patientName: 'Ali Khan', phone: '03001234567', doctorId: 1, appointmentDate: future, reason: 'Routine checkup' }
  let res = await request('/appointments', { method: 'POST', body: payload })
  assert.equal(res.status, 201)
  const created = await res.json()
  assert.equal(created.patientName, 'Ali Khan')
  assert.equal(created.doctor.name, 'Dr. Amina Rahman')
  assert.equal(created.status, 'booked')

  res = await request('/appointments', { method: 'POST', body: { ...payload, patientName: 'Other Patient' } })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'That time slot is already booked for this doctor')

  res = await request('/appointments')
  const list = await res.json()
  assert.equal(list.length, 1)
  assert.equal(list[0].doctor.specialty, 'General Medicine')
})

test('unknown route returns 404 JSON error', async () => {
  const res = await request('/nope')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Route not found')
})
