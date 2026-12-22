import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import app from '../app.js'
import User from '../models/User.js'

let mongo, server, base

before(async () => {
  process.env.JWT_SECRET = 'test-secret'
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri('auth_test'))
  await User.init()
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}/api`
})

after(async () => {
  server.close()
  await mongoose.disconnect()
  await mongo.stop()
})

beforeEach(async () => {
  await User.deleteMany({})
})

const post = (path, body, cookie) =>
  fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: JSON.stringify(body),
  })

const cookieFrom = (res) => res.headers.get('set-cookie')?.split(';')[0]

const register = (body) =>
  post('/auth/register', body ?? { name: 'Ali Khan', email: 'ali@example.com', password: 'secret1' })

test('register validates input and rejects duplicate email', async () => {
  const missing = await post('/auth/register', {})
  assert.equal(missing.status, 400)
  assert.equal((await missing.json()).error, 'Name, email and password are required')

  const invalid = await post('/auth/register', { name: 'A', email: 'bad', password: '123' })
  assert.equal(invalid.status, 400)
  assert.match((await invalid.json()).error, /Name must be at least 2 characters/)

  const first = await register()
  assert.equal(first.status, 201)
  const duplicate = await register()
  assert.equal(duplicate.status, 409)
  assert.equal((await duplicate.json()).error, 'Email already registered')
})

test('register sets httpOnly cookie and returns user without password', async () => {
  const res = await register()
  const cookie = res.headers.get('set-cookie')
  assert.match(cookie, /token=/)
  assert.match(cookie, /HttpOnly/i)
  const { user } = await res.json()
  assert.equal(user.email, 'ali@example.com')
  assert.equal(user.password, undefined)
})

test('protected routes require a valid JWT cookie', async () => {
  const noCookie = await fetch(base + '/protected')
  assert.equal(noCookie.status, 401)
  assert.equal((await noCookie.json()).error, 'Not authenticated')

  const badCookie = await fetch(base + '/protected', { headers: { Cookie: 'token=not-a-jwt' } })
  assert.equal(badCookie.status, 401)
  assert.equal((await badCookie.json()).error, 'Invalid or expired token')

  const { cookie } = await register().then(async (res) => ({ cookie: cookieFrom(res) }))
  const ok = await fetch(base + '/protected', { headers: { Cookie: cookie } })
  assert.equal(ok.status, 200)
  assert.equal((await ok.json()).message, 'You are authorized')

  const me = await fetch(base + '/auth/me', { headers: { Cookie: cookie } })
  assert.equal(me.status, 200)
  assert.equal((await me.json()).user.name, 'Ali Khan')
})

test('login checks credentials and logout clears the cookie', async () => {
  await register()

  const wrong = await post('/auth/login', { email: 'ali@example.com', password: 'wrong1' })
  assert.equal(wrong.status, 401)
  assert.equal((await wrong.json()).error, 'Invalid email or password')

  const login = await post('/auth/login', { email: 'ALI@example.com', password: 'secret1' })
  assert.equal(login.status, 200)
  const cookie = cookieFrom(login)
  assert.ok(cookie)
  assert.equal((await login.json()).user.email, 'ali@example.com')

  const logout = await post('/auth/logout', {}, cookie)
  assert.equal(logout.status, 200)
  assert.match(logout.headers.get('set-cookie'), /token=;/)
})

test('invalid JSON returns a clear 400 error', async () => {
  const res = await fetch(base + '/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{bad json',
  })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid JSON body')
})
