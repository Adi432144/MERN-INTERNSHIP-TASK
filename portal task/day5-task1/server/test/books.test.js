import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import express from 'express'
import { createApp } from '../app.js'
import { createErrorHandler } from '../middleware/errorHandler.js'
import { installProcessGuards } from '../lib/processGuards.js'

const makeLogger = () => {
  const entries = []
  const push = (level) => (message, meta = {}) => entries.push({ level, message, ...meta })
  return { entries, debug: push('debug'), info: push('info'), warn: push('warn'), error: push('error') }
}

let server, base
const logger = makeLogger()

before(async () => {
  server = createApp({ logger, seed: true }).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}/api`
})

after(() => server.close())

const request = (path, method = 'GET', body) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })

test('health and seeded book catalogue load through the API', async () => {
  const health = await (await request('/health')).json()
  assert.equal(health.status, 'ok')
  assert.equal(health.service, 'library-api')

  const books = await (await request('/books')).json()
  assert.equal(books.length, 3)
  assert.equal(books[0].title, 'The Pragmatic Programmer')

  const single = await request('/books/2')
  assert.equal(single.status, 200)
  assert.equal((await single.json()).title, 'Clean Code')
})

test('creates a trimmed book and applies defaults', async () => {
  const res = await request('/books', 'POST', { title: '  Refactoring  ', author: '  Martin Fowler  ' })
  assert.equal(res.status, 201)
  const book = await res.json()
  assert.equal(book.title, 'Refactoring')
  assert.equal(book.author, 'Martin Fowler')
  assert.equal(book.copies, 1)
  assert.equal(book.category, 'other')
  assert.ok(logger.entries.some((entry) => entry.message === 'Book added' && entry.title === 'Refactoring'))
})

test('empty input and wrong types return clear 400 errors', async () => {
  const cases = [
    [{}, 'Title is required'],
    [{ title: '   ', author: 'Ali' }, 'Title is required'],
    [{ title: 123, author: 'Ali' }, 'Title must be a string'],
    [{ title: 'Valid title', author: ['Ali'] }, 'Author must be a string'],
    [{ title: 'Valid title', author: 'Ali', copies: 'many' }, 'Copies must be a number'],
    [{ title: 'Valid title', author: 'Ali', copies: 2.5 }, 'Copies must be a whole number'],
    [{ title: 'Valid title', author: 'Ali', category: 'comics' }, 'Category must be one of: fiction, non-fiction, science, history, other'],
    [[], 'Request body must be a JSON object'],
  ]

  for (const [body, message] of cases) {
    const res = await request('/books', 'POST', body)
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.equal((await res.json()).error, message)
  }
})

test('very large input is rejected safely (field limits and body limit)', async () => {
  let res = await request('/books', 'POST', { title: 'x'.repeat(121), author: 'Ali' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Title must be 120 characters or fewer')

  res = await request('/books', 'POST', { title: 'Valid title', author: 'a'.repeat(81) })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Author must be 80 characters or fewer')

  res = await request('/books', 'POST', { title: 'Valid title', author: 'Ali', copies: 501 })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Copies must be between 0 and 500')

  res = await request('/books', 'POST', { title: 'x'.repeat(30000), author: 'Ali' })
  assert.equal(res.status, 413)
  assert.equal((await res.json()).error, 'Request body is too large')
})

test('bad JSON, unknown routes and missing books return logged JSON errors', async () => {
  let res = await request('/books', 'POST', '{"title": ')
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid JSON body')

  res = await request('/missing')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Route not found')

  res = await request('/books/9999')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Book not found')

  assert.ok(logger.entries.some((entry) => entry.level === 'warn' && entry.status === 400))
  assert.ok(logger.entries.some((entry) => entry.level === 'warn' && entry.status === 404))
})

test('unexpected route errors are logged and do not crash the server', async () => {
  const crashLogs = makeLogger()
  const testApp = express()
  testApp.get('/boom', () => {
    throw new Error('Database exploded')
  })
  testApp.use(createErrorHandler(crashLogs))

  const boomServer = testApp.listen(0)
  await new Promise((resolve) => boomServer.once('listening', resolve))
  const url = `http://127.0.0.1:${boomServer.address().port}/boom`

  try {
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await fetch(url)
      assert.equal(res.status, 500)
      assert.deepEqual(await res.json(), { error: 'Internal server error' })
    }
    assert.equal(crashLogs.entries.filter((entry) => entry.level === 'error').length, 2)
    assert.equal(crashLogs.entries[0].reason, 'Database exploded')
  } finally {
    boomServer.close()
  }
})

test('process guards log uncaught errors and can be removed', () => {
  const guardLogs = makeLogger()
  const proc = new EventEmitter()
  const remove = installProcessGuards(guardLogs, proc)

  proc.emit('uncaughtException', new Error('Boom'))
  proc.emit('unhandledRejection', 'Rejected reason')
  assert.equal(guardLogs.entries.length, 2)
  assert.match(guardLogs.entries[0].message, /Uncaught exception/)
  assert.equal(guardLogs.entries[1].error, 'Rejected reason')

  remove()
  assert.equal(proc.listenerCount('uncaughtException'), 0)
  assert.equal(proc.listenerCount('unhandledRejection'), 0)
})
