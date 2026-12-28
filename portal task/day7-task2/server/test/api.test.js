import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../app.js'
import { config, loadConfig } from '../config.js'

const FIXED_NOW = new Date('2026-06-15T12:00:00.000Z')
const makeLogger = () => {
  const entries = []
  const push = (level) => (message, meta = {}) => entries.push({ level, message, ...meta })
  return { entries, debug: push('debug'), info: push('info'), warn: push('warn'), error: push('error') }
}

let server, base
const logger = makeLogger()

before(async () => {
  server = createApp({ logger, now: () => FIXED_NOW }).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}/api`
})

after(() => server.close())

const request = (path, { method = 'GET', body, target = base } = {}) =>
  fetch(target + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })

test('server settings load from environment with safe defaults', () => {
  const custom = loadConfig({
    PORT: '6100',
    NODE_ENV: 'production',
    BORROW_DAYS: '21',
    FINE_PER_DAY: '1.25',
    MAX_COPIES: '50',
    JSON_LIMIT: '10kb',
    LOG_LEVEL: 'warn',
  })
  assert.equal(custom.port, 6100)
  assert.equal(custom.nodeEnv, 'production')
  assert.equal(custom.borrowDays, 21)
  assert.equal(custom.finePerDay, 1.25)
  assert.equal(custom.maxCopies, 50)
  assert.equal(custom.jsonLimit, '10kb')
  assert.equal(custom.logLevel, 'warn')
  const defaults = loadConfig({})
  assert.equal(defaults.port, 5000)
  assert.equal(defaults.borrowDays, 14)
  assert.equal(defaults.finePerDay, 0.5)
  assert.equal(defaults.maxCopies, 500)
  assert.equal(loadConfig({ PORT: 'abc', BORROW_DAYS: '-3', FINE_PER_DAY: 'free' }).borrowDays, 14)
  assert.equal(config.borrowDays, 14)
})

test('health, seeded catalogue search, members and decorated loans respond', async () => {
  let res = await request('/health')
  assert.equal(res.status, 200)
  const health = await res.json()
  assert.equal(health.status, 'ok')
  assert.equal(health.service, 'library-hub-api')
  assert.deepEqual(health.policy, { borrowDays: 14, finePerDay: 0.5, maxCopies: 500 })

  res = await request('/books')
  assert.equal((await res.json()).length, 5)

  res = await request('/books?search=clean')
  const clean = await res.json()
  assert.equal(clean.length, 1)
  assert.equal(clean[0].isbn, '9780132350884')

  res = await request('/books?category=science')
  assert.equal((await res.json())[0].title, 'A Brief History of Time')

  res = await request('/members')
  assert.equal((await res.json()).length, 4)

  res = await request('/loans')
  const loans = await res.json()
  assert.equal(loans.length, 5)
  const overdue = loans.find((loan) => loan.id === 2)
  assert.equal(overdue.status, 'overdue')
  assert.equal(overdue.overdueDays, 4)
  assert.equal(overdue.fine, 2)
  assert.equal(overdue.book.title, 'Clean Code')
  assert.equal(overdue.member.name, 'Bilal Ahmed')

  res = await request('/loans?status=overdue')
  assert.equal((await res.json()).length, 1)
})

test('book creation validates edge cases and rejects duplicate ISBN', async () => {
  let res = await request('/books', {
    method: 'POST',
    body: { title: '  Refactoring  ', author: '  Martin Fowler  ', isbn: '978-0-13-475759-9', copies: 2, category: 'Non-Fiction' },
  })
  assert.equal(res.status, 201)
  const book = await res.json()
  assert.equal(book.title, 'Refactoring')
  assert.equal(book.isbn, '9780134757599')
  assert.equal(book.availableCopies, 2)
  assert.equal(book.category, 'non-fiction')

  res = await request('/books', { method: 'POST', body: { title: 'Duplicate', author: 'Ali', isbn: '9780134757599' } })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'ISBN already exists')

  const cases = [
    [{}, 'Title is required'],
    [{ title: 42, author: 'Ali', isbn: '1234567890' }, 'Title must be a string'],
    [{ title: 'Valid Title', author: ['Ali'], isbn: '1234567890' }, 'Author must be a string'],
    [{ title: 'Valid Title', author: 'Ali', isbn: 99 }, 'ISBN must be a string'],
    [{ title: 'Valid Title', author: 'Ali', isbn: 'abc' }, 'ISBN must be 10-17 characters using digits, X, hyphens or spaces'],
    [{ title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 'many' }, 'Copies must be a number'],
    [{ title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 2.5 }, 'Copies must be a whole number'],
    [{ title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 501 }, 'Copies must be between 0 and 500'],
    [{ title: 'Valid Title', author: 'Ali', isbn: '1234567890', category: 'comics' }, 'Category must be one of: fiction, non-fiction, science, history, other'],
    [[], 'Request body must be a JSON object'],
  ]
  for (const [body, message] of cases) {
    res = await request('/books', { method: 'POST', body })
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.equal((await res.json()).error, message)
  }

  res = await request('/books', { method: 'POST', body: { title: 'x'.repeat(121), author: 'Ali', isbn: '1234567890' } })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Title must be 120 characters or fewer')

  res = await request('/books', { method: 'POST', body: { title: 'x'.repeat(30000), author: 'Ali', isbn: '1234567890' } })
  assert.equal(res.status, 413)
  assert.equal((await res.json()).error, 'Request body is too large')
})

test('loan creation validates input, enforces policy and updates availability', async () => {
  let res = await request('/loans', { method: 'POST', body: {} })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Book id is required')

  res = await request('/loans', { method: 'POST', body: { bookId: 'one', memberId: 1 } })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Book id must be a positive integer')

  res = await request('/loans', { method: 'POST', body: [1, 2] })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Request body must be a JSON object')

  res = await request('/loans', { method: 'POST', body: { bookId: 999, memberId: 1 } })
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Book not found')

  res = await request('/loans', { method: 'POST', body: { bookId: 3, memberId: 4 } })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'Member is inactive')

  res = await request('/loans', { method: 'POST', body: { bookId: 5, memberId: 2 } })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'No copies available')

  res = await request('/loans', { method: 'POST', body: { bookId: 1, memberId: 1 } })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'Member already has this book on loan')

  res = await request('/loans', { method: 'POST', body: { bookId: 3, memberId: 1 } })
  assert.equal(res.status, 201)
  const loan = await res.json()
  assert.equal(loan.bookId, 3)
  assert.equal(loan.memberId, 1)
  assert.equal(loan.status, 'active')
  assert.equal(loan.dueDate, '2026-06-29T12:00:00.000Z')

  res = await request('/books?search=Brief')
  assert.equal((await res.json())[0].availableCopies, 0)

  res = await request('/loans/999/return', { method: 'PATCH' })
  assert.equal(res.status, 404)
  res = await request('/loans/not-a-number/return', { method: 'PATCH' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid loan id')

  res = await request(`/loans/${loan.id}/return`, { method: 'PATCH' })
  assert.equal(res.status, 200)
  const returned = await res.json()
  assert.equal(returned.status, 'returned')
  assert.equal(returned.returnedAt, FIXED_NOW.toISOString())

  res = await request('/books?search=Brief')
  assert.equal((await res.json())[0].availableCopies, 1)

  res = await request(`/loans/${loan.id}/return`, { method: 'PATCH' })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'Loan already returned')
})

test('custom maxCopies and empty seed list behave correctly', async () => {
  const emptyServer = createApp({ logger: makeLogger(), seed: false, appConfig: { ...config, maxCopies: 10 } }).listen(0)
  await new Promise((resolve) => emptyServer.once('listening', resolve))
  const emptyBase = `http://127.0.0.1:${emptyServer.address().port}/api`
  try {
    for (const path of ['/books', '/members', '/loans']) {
      const res = await request(path, { target: emptyBase })
      assert.deepEqual(await res.json(), [])
    }
    let res = await request('/books', {
      method: 'POST',
      target: emptyBase,
      body: { title: 'Small Stack', author: 'Some Author', isbn: '1234567890', copies: 11 },
    })
    assert.equal(res.status, 400)
    assert.equal((await res.json()).error, 'Copies must be between 0 and 10')
    res = await request('/books', {
      method: 'POST',
      target: emptyBase,
      body: { title: 'Small Stack', author: 'Some Author', isbn: '1234567890', copies: 10 },
    })
    assert.equal(res.status, 201)
  } finally {
    emptyServer.close()
  }
})

test('malformed JSON, unknown routes and unexpected failures log cleanly', async () => {
  let res = await request('/books', { method: 'POST', body: '{"title": ' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid JSON body')

  res = await request('/missing')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Route not found')

  assert.ok(logger.entries.some((entry) => entry.level === 'warn' && entry.status === 400))
  assert.ok(logger.entries.some((entry) => entry.level === 'warn' && entry.status === 404))
  assert.ok(logger.entries.some((entry) => entry.level === 'info' && entry.message === 'Book added'))
})
