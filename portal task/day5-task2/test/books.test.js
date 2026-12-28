import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import { createApp } from '../app.js'
import { createErrorHandler } from '../middleware/errorHandler.js'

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

test('health check and seeded catalogue are available', async () => {
  const health = await (await request('/health')).json()
  assert.equal(health.status, 'ok')
  assert.equal(health.service, 'library-api')

  const books = await (await request('/books')).json()
  assert.equal(books.length, 3)
  assert.equal(books[1].isbn, '9780132350884')

  const filtered = await (await request('/books?search=clean&category=non-fiction')).json()
  assert.equal(filtered.length, 1)
  assert.equal(filtered[0].title, 'Clean Code')
})

test('creates, updates and deletes a book with normalized payload', async () => {
  let res = await request('/books', 'POST', {
    title: '  Refactoring  ',
    author: '  Martin Fowler  ',
    isbn: '978-0-13-475759-9',
    copies: 5,
    category: 'Non-Fiction',
  })
  assert.equal(res.status, 201)
  const book = await res.json()
  assert.equal(book.title, 'Refactoring')
  assert.equal(book.isbn, '9780134757599')
  assert.equal(book.category, 'non-fiction')

  res = await request(`/books/${book.id}`, 'PATCH', { copies: 4, title: 'Refactoring 2nd Edition' })
  assert.equal(res.status, 200)
  assert.equal((await res.json()).copies, 4)

  res = await request(`/books/${book.id}`, 'DELETE')
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { message: 'Book deleted' })

  res = await request(`/books/${book.id}`)
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Book not found')
})

test('empty, wrong-type and very large input return clear 400/413 errors', async () => {
  const cases = [
    [{}, 'Title is required'],
    [{ title: '  ', author: 'Ali', isbn: '1234567890' }, 'Title is required'],
    [{ title: 42, author: 'Ali', isbn: '1234567890' }, 'Title must be a string'],
    [{ title: 'Valid title', author: ['Ali'], isbn: '1234567890' }, 'Author must be a string'],
    [{ title: 'Valid title', author: 'Ali' }, 'ISBN is required'],
    [{ title: 'Valid title', author: 'Ali', isbn: 'abc' }, 'ISBN must be 10-17 characters using digits, X, hyphens or spaces'],
    [{ title: 'Valid title', author: 'Ali', isbn: '1234567890', copies: 'many' }, 'Copies must be a number'],
    [{ title: 'Valid title', author: 'Ali', isbn: '1234567890', copies: 1.5 }, 'Copies must be a whole number'],
    [{ title: 'Valid title', author: 'Ali', isbn: '1234567890', copies: -1 }, 'Copies must be between 0 and 500'],
    [{ title: 'Valid title', author: 'Ali', isbn: '1234567890', category: 'comics' }, 'Category must be one of: fiction, non-fiction, science, history, other'],
    [[], 'Request body must be a JSON object'],
  ]

  for (const [body, message] of cases) {
    const res = await request('/books', 'POST', body)
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.equal((await res.json()).error, message)
  }

  let res = await request('/books', 'POST', { title: 'x'.repeat(121), author: 'Ali', isbn: '1234567890' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Title must be 120 characters or fewer')

  res = await request('/books', 'POST', { title: 'Valid title', author: 'Ali', isbn: '1234567890', copies: 501 })
  assert.equal(res.status, 400)

  res = await request('/books', 'POST', { title: 'x'.repeat(30000), author: 'Ali', isbn: '1234567890' })
  assert.equal(res.status, 413)
  assert.equal((await res.json()).error, 'Request body is too large')

  res = await request('/books', 'POST', { title: 'Valid title', author: 'Ali', isbn: 'not-an-isbn' })
  assert.equal(res.status, 400)
})

test('duplicate ISBN conflicts and invalid ids are rejected', async () => {
  const payload = { title: 'Duplicate Test', author: 'Some Author', isbn: '9780132350884' }
  let res = await request('/books', 'POST', payload)
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'ISBN already exists')

  res = await request('/books/not-a-number')
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid book id')

  res = await request('/books/1', 'PATCH', {})
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'No valid fields to update')

  res = await request('/books/999', 'PATCH', { title: 'Missing Book' })
  assert.equal(res.status, 404)
})

test('malformed JSON, unknown routes and unexpected failures are logged cleanly', async () => {
  let res = await request('/books', 'POST', '{"title": ')
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid JSON body')

  res = await request('/unknown')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Route not found')

  assert.ok(logger.entries.some((entry) => entry.level === 'warn' && entry.status === 400))
  assert.ok(logger.entries.some((entry) => entry.level === 'warn' && entry.status === 404))

  const boomLogger = makeLogger()
  const boomApp = express()
  boomApp.get('/api/boom', () => {
    throw new Error('Simulated failure')
  })
  boomApp.use(createErrorHandler(boomLogger))
  const boomServer = boomApp.listen(0)
  await new Promise((resolve) => boomServer.once('listening', resolve))
  try {
    const boomUrl = `http://127.0.0.1:${boomServer.address().port}/api/boom`
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await fetch(boomUrl)
      assert.equal(response.status, 500)
      assert.deepEqual(await response.json(), { error: 'Internal server error' })
    }
    const errors = boomLogger.entries.filter((entry) => entry.level === 'error')
    assert.equal(errors.length, 2)
    assert.equal(errors[0].reason, 'Simulated failure')
  } finally {
    boomServer.close()
  }
})
