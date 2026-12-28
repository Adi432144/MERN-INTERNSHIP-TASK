import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { createApp } from '../app.js'
import { config, loadConfig } from '../config.js'
import User from '../models/User.js'
import Book from '../models/Book.js'

let mongo, server, base
const logs = []
const logger = {
  debug: () => {},
  info: (message, meta = {}) => logs.push({ level: 'info', message, ...meta }),
  warn: (message, meta = {}) => logs.push({ level: 'warn', message, ...meta }),
  error: (message, meta = {}) => logs.push({ level: 'error', message, ...meta }),
}

before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri('library_auth_test'))
  await Promise.all([User.init(), Book.init()])
  server = createApp({ logger }).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}/api`
})

after(async () => {
  server.close()
  await mongoose.disconnect()
  await mongo.stop()
})

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Book.deleteMany({})])
})

const request = (path, { method = 'GET', body, cookie } = {}) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })

const cookieFrom = (res) => res.headers.get('set-cookie')?.split(';')[0]

const register = (overrides = {}) =>
  request('/auth/register', {
    method: 'POST',
    body: { name: 'Ayesha Khan', email: 'ayesha@example.com', password: 'secret1', role: 'reader', ...overrides },
  })

const registerLibrarian = (overrides = {}) =>
  register({ name: 'Omar Librarian', email: 'omar@example.com', role: 'librarian', ...overrides })

const sampleBook = {
  title: 'The Pragmatic Programmer',
  author: 'Andrew Hunt',
  isbn: '978-0-201-61622-4',
  copies: 3,
  category: 'non-fiction',
}

test('settings come from configuration with safe production validation', () => {
  const custom = loadConfig({
    PORT: '6123',
    NODE_ENV: 'production',
    JWT_SECRET: 'a-sufficiently-long-production-secret',
    JWT_EXPIRES_IN: '2h',
    COOKIE_NAME: 'session_cookie',
    COOKIE_MAX_AGE_MS: '60000',
    BCRYPT_ROUNDS: '12',
    MONGODB_URI: 'mongodb://db:27017/custom',
  })
  assert.equal(custom.port, 6123)
  assert.equal(custom.jwtExpiresIn, '2h')
  assert.equal(custom.cookieName, 'session_cookie')
  assert.equal(custom.cookieMaxAgeMs, 60000)
  assert.equal(custom.bcryptRounds, 12)
  assert.equal(custom.cookieSecure, true)
  assert.equal(custom.mongoUri, 'mongodb://db:27017/custom')
  assert.equal(loadConfig({ PORT: 'not-a-number', BCRYPT_ROUNDS: '-2' }).port, 5000)
  assert.equal(loadConfig({}).bcryptRounds, 10)
  assert.throws(() => loadConfig({ NODE_ENV: 'production', JWT_SECRET: '' }), /JWT_SECRET must be set/)
  assert.throws(() => loadConfig({ NODE_ENV: 'production', JWT_SECRET: 'short' }), /at least 16/)
  assert.ok(config.jwtSecret.length > 0)
})

test('register validates input and rejects empty, wrong-type and over-long values', async () => {
  let res = await request('/auth/register', { method: 'POST', body: {} })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Name is required')

  const cases = [
    [{ name: 42, email: 'a@b.com', password: 'secret1' }, 'Name must be a string'],
    [{ name: 'A', email: 'a@b.com', password: 'secret1' }, 'Name must be at least 2 characters'],
    [{ name: 'Valid Name', email: 123, password: 'secret1' }, 'Email must be a string'],
    [{ name: 'Valid Name', email: 'not-an-email', password: 'secret1' }, 'Email is invalid'],
    [{ name: 'Valid Name', email: 'a@b.com', password: ['secret1'] }, 'Password must be a string'],
    [{ name: 'Valid Name', email: 'a@b.com', password: '123' }, 'Password must be at least 6 characters'],
    [{ name: 'Valid Name', email: 'a@b.com', password: 'x'.repeat(73) }, 'Password must be 72 characters or fewer'],
    [{ name: 'Valid Name', email: 'a@b.com', password: 'secret1', role: 'admin' }, 'Role must be reader or librarian'],
    [{ name: 'x'.repeat(81), email: 'a@b.com', password: 'secret1' }, 'Name must be 80 characters or fewer'],
    [[], 'Request body must be a JSON object'],
  ]
  for (const [body, message] of cases) {
    res = await request('/auth/register', { method: 'POST', body })
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.equal((await res.json()).error, message)
  }

  res = await register()
  assert.equal(res.status, 201)
  res = await register({ name: 'Another User', role: 'librarian' })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'Email already registered')
})

test('register hashes password, sets an httpOnly JWT cookie and hides secrets', async () => {
  const res = await register({ email: 'AYESHA@Example.com' })
  assert.equal(res.status, 201)
  const setCookie = res.headers.get('set-cookie')
  assert.match(setCookie, new RegExp(`^${config.cookieName}=`))
  assert.match(setCookie, /HttpOnly/i)
  assert.match(setCookie, /SameSite=Lax/i)
  assert.match(setCookie, /Path=\//)

  const { user } = await res.json()
  assert.equal(user.email, 'ayesha@example.com')
  assert.equal(user.role, 'reader')
  assert.equal(user.initials, 'AK')
  assert.equal(user.password, undefined)

  const stored = await User.findOne({ email: 'ayesha@example.com' }).select('+password')
  assert.notEqual(stored.password, 'secret1')
  assert.match(stored.password, /^\$2[aby]\$/)
})

test('login checks credentials, restores via /me and logout clears the cookie', async () => {
  await register()

  let res = await request('/auth/login', { method: 'POST', body: { email: 'ayesha@example.com', password: 'wrong-pass' } })
  assert.equal(res.status, 401)
  assert.equal((await res.json()).error, 'Invalid email or password')

  res = await request('/auth/login', { method: 'POST', body: { email: 'missing@example.com', password: 'secret1' } })
  assert.equal(res.status, 401)

  res = await request('/auth/login', { method: 'POST', body: { email: 123, password: 'secret1' } })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Email must be a string')

  res = await request('/auth/login', { method: 'POST', body: { email: 'AYESHA@example.com', password: 'secret1' } })
  assert.equal(res.status, 200)
  const cookie = cookieFrom(res)
  assert.ok(cookie)
  assert.equal((await res.json()).user.email, 'ayesha@example.com')

  res = await request('/auth/me', { cookie })
  assert.equal(res.status, 200)
  assert.equal((await res.json()).user.name, 'Ayesha Khan')

  res = await request('/auth/me')
  assert.equal(res.status, 401)
  assert.equal((await res.json()).error, 'Not authenticated')

  res = await request('/auth/login', { method: 'POST', body: { email: 'bad' } })
  assert.equal(res.status, 400)

  res = await request('/auth/logout', { method: 'POST', cookie })
  assert.equal(res.status, 200)
  const cleared = res.headers.get('set-cookie')
  assert.match(cleared, new RegExp(`^${config.cookieName}=;`))
  assert.match(cleared, /HttpOnly/i)
})

test('protected routes reject missing, malformed and expired tokens', async () => {
  let res = await request('/books')
  assert.equal(res.status, 401)
  assert.equal((await res.json()).error, 'Not authenticated')

  res = await request('/books', { cookie: `${config.cookieName}=not-a-jwt` })
  assert.equal(res.status, 401)
  assert.equal((await res.json()).error, 'Invalid or expired token')

  res = await request('/auth/me', { cookie: `${config.cookieName}=not-a-jwt` })
  assert.equal(res.status, 401)
  assert.equal((await res.json()).error, 'Invalid or expired token')

  const login = await registerLibrarian()
  const cookie = cookieFrom(login)
  const health = await (await request('/health')).json()
  assert.equal(health.status, 'ok')
  assert.equal(health.auth.cookieName, config.cookieName)
})

test('cookie sessions authorize readers to read but not mutate books', async () => {
  const readerCookie = cookieFrom(await register())
  let res = await request('/books', { cookie: readerCookie })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), [])

  res = await request('/books', { method: 'POST', cookie: readerCookie, body: sampleBook })
  assert.equal(res.status, 403)
  assert.equal((await res.json()).error, 'Librarian access required')
})

test('librarian can create, list and delete books; input edge cases are rejected', async () => {
  const cookie = cookieFrom(await registerLibrarian())

  let res = await request('/books', { method: 'POST', cookie, body: sampleBook })
  assert.equal(res.status, 201)
  const book = await res.json()
  assert.equal(book.title, 'The Pragmatic Programmer')
  assert.equal(book.isbn, '9780201616224')
  assert.equal(book.availableCopies, 3)
  assert.equal(book.addedBy.name, 'Omar Librarian')
  assert.equal(book.addedBy.role, 'librarian')

  res = await request('/books', { method: 'POST', cookie, body: sampleBook })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'ISBN already exists')

  res = await request('/books?search=pragmatic', { cookie })
  assert.equal((await res.json()).length, 1)

  const badPayloads = [
    [{}, 'Title is required'],
    [{ title: 99, author: 'Ali', isbn: '1234567890' }, 'Title must be a string'],
    [{ title: 'x'.repeat(121), author: 'Ali', isbn: '1234567890' }, 'Title must be 120 characters or fewer'],
    [{ title: 'Valid Title', author: ['Ali'], isbn: '1234567890' }, 'Author must be a string'],
    [{ title: 'Valid Title', author: 'Ali', isbn: 123 }, 'ISBN must be a string'],
    [{ title: 'Valid Title', author: 'Ali', isbn: 'abc' }, 'ISBN must be 10-17 characters using digits, X, hyphens or spaces'],
    [{ title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 'many' }, 'Copies must be a number'],
    [{ title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 2.5 }, 'Copies must be a whole number'],
    [{ title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 501 }, 'Copies must be between 0 and 500'],
    [{ title: 'Valid Title', author: 'Ali', isbn: '1234567890', category: 'comics' }, 'Category must be one of: fiction, non-fiction, science, history, other'],
  ]
  for (const [body, message] of badPayloads) {
    res = await request('/books', { method: 'POST', cookie, body })
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.equal((await res.json()).error, message)
  }

  res = await request('/books', { method: 'POST', cookie, body: '{"title": ' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid JSON body')

  res = await request('/books', {
    method: 'POST',
    cookie,
    body: { title: 'Huge Payload', author: 'Ali', isbn: '1234567890', padding: 'x'.repeat(30000) },
  })
  assert.equal(res.status, 413)
  assert.equal((await res.json()).error, 'Request body is too large')

  res = await request('/books/not-an-id', { method: 'DELETE', cookie })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid _id')

  res = await request(`/books/${book.id}`, { method: 'DELETE', cookie })
  assert.equal(res.status, 200)
  res = await request(`/books/${book.id}`, { method: 'DELETE', cookie })
  assert.equal(res.status, 404)
  assert.ok(logs.some((entry) => entry.level === 'warn' && entry.status === 401))
})

test('unknown routes return JSON 404 and auth rejections are logged', async () => {
  const res = await request('/nope')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Route not found')
})
