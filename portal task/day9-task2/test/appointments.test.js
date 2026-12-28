import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../app.js'
import { loadConfig } from '../config.js'

let server, base
const config = loadConfig({ PORT: '0', NODE_ENV: 'test', APP_NAME: 'CareDesk API', MAX_APPOINTMENTS_PER_DOCTOR_DAY: '2', JSON_LIMIT: '20kb' })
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

const future = (hour) => `2030-06-15T${hour}:00:00.000Z`

test('config maps env values with safe defaults', () => {
  assert.equal(config.appName, 'CareDesk API')
  assert.equal(config.maxAppointmentsPerDoctorDay, 2)
  const fallback = loadConfig({})
  assert.equal(fallback.port, 5000)
  assert.equal(fallback.maxAppointmentsPerDoctorDay, 8)
})

test('health and doctors endpoints respond', async () => {
  let res = await request('/health')
  const health = await res.json()
  assert.equal(res.status, 200)
  assert.equal(health.status, 'ok')
  assert.equal(health.maxAppointmentsPerDoctorDay, 2)

  res = await request('/doctors')
  const doctors = await res.json()
  assert.equal(res.status, 200)
  assert.equal(doctors.length, 3)
})

test('POST /appointments validates empty, wrong-type, and invalid input', async () => {
  const badCases = [
    [{}, 'Patient name is required'],
    [{ patientName: 42, phone: '1234567', doctorId: 1, appointmentDate: future('09'), reason: 'Fever' }, 'Patient name must be a string'],
    [{ patientName: 'A', phone: '1234567', doctorId: 1, appointmentDate: future('09'), reason: 'Fever' }, 'Patient name must be at least 2 characters'],
    [{ patientName: 'Ali Khan', phone: 'abcdefg', doctorId: 1, appointmentDate: future('09'), reason: 'Fever' }, 'Phone number format is invalid'],
    [{ patientName: 'Ali Khan', phone: '03001234567', doctorId: 'x', appointmentDate: future('09'), reason: 'Fever' }, 'Doctor must be a valid id'],
    [{ patientName: 'Ali Khan', phone: '03001234567', doctorId: 99, appointmentDate: future('09'), reason: 'Fever' }, 'Selected doctor does not exist'],
    [{ patientName: 'Ali Khan', phone: '03001234567', doctorId: 1, appointmentDate: 'not-a-date', reason: 'Fever' }, 'Appointment date is invalid'],
    [{ patientName: 'Ali Khan', phone: '03001234567', doctorId: 1, appointmentDate: '2020-01-01T10:00:00.000Z', reason: 'Fever' }, 'Appointment date must be in the future'],
    [{ patientName: 'Ali Khan', phone: '03001234567', doctorId: 1, appointmentDate: future('09'), reason: '' }, 'Reason is required'],
    [[], 'Request body must be a JSON object'],
  ]

  for (const [body, message] of badCases) {
    const res = await request('/appointments', { method: 'POST', body })
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.equal((await res.json()).error, message)
  }

  const badJson = await request('/appointments', { method: 'POST', body: '{"patientName":' })
  assert.equal(badJson.status, 400)
  assert.equal((await badJson.json()).error, 'Invalid JSON body')
})

test('creates, reads, prevents conflicts, enforces day capacity, and updates status', async () => {
  const basePayload = { patientName: 'Ali Khan', phone: '03001234567', doctorId: 1, reason: 'Routine checkup' }

  let res = await request('/appointments', { method: 'POST', body: { ...basePayload, appointmentDate: future('09') } })
  assert.equal(res.status, 201)
  const first = await res.json()
  assert.equal(first.doctor.name, 'Dr. Amina Rahman')
  assert.equal(first.status, 'booked')

  // duplicate slot
  res = await request('/appointments', { method: 'POST', body: { ...basePayload, appointmentDate: future('09'), patientName: 'Other' } })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'That time slot is already booked for this doctor')

  // second slot same doctor/day ok (capacity 2)
  res = await request('/appointments', { method: 'POST', body: { ...basePayload, appointmentDate: future('10') } })
  assert.equal(res.status, 201)

  // third slot exceeds per-doctor-per-day capacity
  res = await request('/appointments', { method: 'POST', body: { ...basePayload, appointmentDate: future('11') } })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'Doctor has no capacity left for that day')

  // read by id
  res = await request(`/appointments/${first.id}`)
  assert.equal(res.status, 200)
  assert.equal((await res.json()).id, first.id)

  // invalid id / not found
  res = await request('/appointments/abc')
  assert.equal(res.status, 400)
  res = await request('/appointments/9999')
  assert.equal(res.status, 404)

  // status update
  res = await request(`/appointments/${first.id}/status`, { method: 'PATCH', body: { status: 'completed' } })
  assert.equal(res.status, 200)
  assert.equal((await res.json()).status, 'completed')

  res = await request(`/appointments/${first.id}/status`, { method: 'PATCH', body: { status: 'nope' } })
  assert.equal(res.status, 400)
  assert.match((await res.json()).error, /Status must be one of/)

  // list
  res = await request('/appointments')
  const list = await res.json()
  assert.equal(list.length, 2)
})

test('unknown route returns 404 JSON error', async () => {
  const res = await request('/nope')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Route not found')
})
