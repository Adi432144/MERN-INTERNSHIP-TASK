import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../app.js'
import { loadConfig } from '../config.js'

let server, base
const config = loadConfig({
  PORT: '0',
  NODE_ENV: 'test',
  CLIENT_ORIGIN: 'http://localhost:5173,https://library.example.com',
  APP_NAME: 'Shelfwise Catalogue',
  JSON_LIMIT: '20kb',
})

before(async () => {
  server = createApp({ appConfig: config }).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}/api`
})

after(() => server.close())

const request = (path, { method = 'GET', body, headers = {} } = {}) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })

test('config maps env values and normalizes origins', () => {
  assert.equal(config.nodeEnv, 'test')
  assert.equal(config.appName, 'Shelfwise Catalogue')
  assert.deepEqual(config.clientOrigins, ['http://localhost:5173', 'https://library.example.com'])
  const fallback = loadConfig({})
  assert.equal(fallback.port, 5000)
  assert.deepEqual(fallback.clientOrigins, ['http://localhost:5173'])
})

test('health exposes env-mapped app name and seeded books list', async () => {
  let res = await request('/health')
  assert.equal(res.status, 200)
  const health = await res.json()
  assert.equal(health.status, 'ok')
  assert.equal(health.app, 'Shelfwise Catalogue')
  assert.equal(health.env, 'test')

  res = await request('/books')
  assert.equal(res.status, 200)
  const books = await res.json()
  assert.equal(books.length, 3)
  assert.equal(books[0].title, 'The Pragmatic Programmer')

  res = await request('/books?search=hawking')
  assert.equal((await res.json()).length, 1)
})

test('CORS allows configured origin and blocks unknown origin', async () => {
  let res = await request('/health', { headers: { Origin: 'https://library.example.com' } })
  assert.equal(res.headers.get('access-control-allow-origin'), 'https://library.example.com')

  res = await request('/health', { headers: { Origin: 'https://evil.example.com' } })
  assert.equal(res.status, 403)
  assert.equal((await res.json()).error, 'Origin not allowed by CORS')
})

test('book creation validates input and rejects duplicates / bad JSON', async () => {
  let res = await request('/books', { method: 'POST', body: {} })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Title is required')

  const cases = [
    [{ title: 42, author: 'Ali', isbn: '1234567890' }, 'Title must be a string'],
    [{ title: 'x'.repeat(121), author: 'Ali', isbn: '1234567890' }, 'Title must be 120 characters or fewer'],
    [{ title: 'Valid', author: ['Ali'], isbn: '1234567890' }, 'Author must be a string'],
    [{ title: 'Valid', author: 'Ali', isbn: 123 }, 'ISBN must be a string'],
    [{ title: 'Valid', author: 'Ali', isbn: 'abc' }, 'ISBN must be 10-17 characters using digits, X, hyphens or spaces'],
    [{ title: 'Valid', author: 'Ali', isbn: '1234567890', copies: 'many' }, 'Copies must be a number'],
    [{ title: 'Valid', author: 'Ali', isbn: '1234567890', copies: 2.5 }, 'Copies must be a whole number'],
    [{ title: 'Valid', author: 'Ali', isbn: '1234567890', copies: 501 }, 'Copies must be between 0 and 500'],
    [{ title: 'Valid', author: 'Ali', isbn: '1234567890', category: 'comics' }, 'Category must be one of: fiction, non-fiction, science, history, other'],
  ]
  for (const [body, message] of cases) {
    res = await request('/books', { method: 'POST', body })
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.equal((await res.json()).error, message)
  }

  res = await request('/books', {
    method: 'POST',
    body: { title: '  Clean Architecture  ', author: 'Robert C. Martin', isbn: '978-0-13-449416-6', copies: 2, category: 'non-fiction' },
  })
  assert.equal(res.status, 201)
  const created = await res.json()
  assert.equal(created.title, 'Clean Architecture')
  assert.equal(created.isbn, '9780134494166')
  assert.equal(created.category, 'non-fiction')

  res = await request('/books', {
    method: 'POST',
    body: { title: 'Dup', author: 'Someone', isbn: '9780134494166' },
  })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'ISBN already exists')

  res = await request('/books', { method: 'POST', body: '{"title":' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid JSON body')

  res = await request('/books', { method: 'POST', body: { title: 'x'.repeat(30000), author: 'A', isbn: '1234567890' } })
  assert.equal(res.status, 413)
  assert.equal((await res.json()).error, 'Request body is too large')
})

test('unknown route returns 404 JSON error', async () => {
  const res = await request('/nope')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Route not found')
})
