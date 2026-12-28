import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { createApp } from '../app.js'
import Book from '../models/Book.js'
import Member from '../models/Member.js'
import Loan from '../models/Loan.js'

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
  await mongoose.connect(mongo.getUri('library_models_test'))
  await Promise.all([Book.init(), Member.init(), Loan.init()])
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
  await Promise.all([Book.deleteMany({}), Member.deleteMany({}), Loan.deleteMany({})])
})

const request = (path, method = 'GET', body) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })

const makeBook = (overrides = {}) =>
  Book.create({ title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0-13-235088-4', copies: 2, ...overrides })

const makeMember = (overrides = {}) =>
  Member.create({ name: 'Ayesha Khan', email: 'ayesha@example.com', membershipType: 'premium', ...overrides })

test('Book schema trims, normalizes and exposes availability virtuals', async () => {
  const book = await Book.create({
    title: '  Refactoring  ',
    author: '  Martin Fowler  ',
    isbn: '978-0-13-475759-9',
    copies: 3,
    category: 'Non-Fiction',
  })
  assert.equal(book.title, 'Refactoring')
  assert.equal(book.author, 'Martin Fowler')
  assert.equal(book.isbn, '9780134757599')
  assert.equal(book.category, 'non-fiction')
  assert.equal(book.availableCopies, 3)
  assert.equal(book.isAvailable, true)
  assert.equal(book.availabilityLabel, '3 of 3 available')

  const json = book.toJSON()
  assert.equal(json.isAvailable, true)
  assert.equal(json.availabilityLabel, '3 of 3 available')

  const zero = await Book.create({ title: 'Zero Copies', author: 'No One', isbn: '1234567890', copies: 0 })
  assert.equal(zero.availableCopies, 0)
  assert.equal(zero.isAvailable, false)
  assert.equal(zero.availabilityLabel, 'Out of catalogue')
})

test('Book schema rejects empty, wrong-type and very large input', async () => {
  const empty = await Book.create({}).catch((err) => err)
  assert.equal(empty.name, 'ValidationError')
  assert.match(empty.message, /Title is required/)
  assert.match(empty.message, /Author is required/)
  assert.match(empty.message, /ISBN is required/)

  const wrongTypes = await Book.create({ title: 123, author: ['Ali'], isbn: '1234567890', copies: 'many' }).catch((err) => err)
  assert.equal(wrongTypes.name, 'ValidationError')

  const tooLong = await Book.create({ title: 'x'.repeat(121), author: 'a'.repeat(81), isbn: '1234567890' }).catch((err) => err)
  assert.equal(tooLong.name, 'ValidationError')
  assert.match(tooLong.message, /Title must be 120 characters or fewer/)
  assert.match(tooLong.message, /Author must be 80 characters or fewer/)

  const badIsbn = new Book({ title: 'Valid Title', author: 'Valid Author', isbn: 'abc!' })
  await assert.rejects(() => badIsbn.validate(), /ISBN must be 10-16 characters/)

  const badCopies = new Book({ title: 'Valid Title', author: 'Valid Author', isbn: '1234567890', copies: 2.5 })
  await assert.rejects(() => badCopies.validate(), /Copies must be a whole number/)

  const overAvailable = new Book({
    title: 'Valid Title',
    author: 'Valid Author',
    isbn: '1234567890',
    copies: 2,
    availableCopies: 5,
  })
  await assert.rejects(() => overAvailable.validate(), /Available copies cannot exceed total copies/)
})

test('Member schema validates fields and exposes initials + membership virtuals', async () => {
  const member = await makeMember({ name: '  Ayesha Noor Khan  ', email: 'AYESHA@Example.com' })
  assert.equal(member.name, 'Ayesha Noor Khan')
  assert.equal(member.email, 'ayesha@example.com')
  assert.equal(member.initials, 'ANK')
  assert.equal(member.membershipLabel, 'Premium member')
  assert.equal(member.toJSON().initials, 'ANK')

  const inactive = await makeMember({ name: 'Old Member', email: 'old@example.com', membershipType: 'basic', active: false })
  assert.equal(inactive.membershipLabel, 'Basic member (inactive)')

  const empty = await Member.create({}).catch((err) => err)
  assert.equal(empty.name, 'ValidationError')
  assert.match(empty.message, /Member name is required/)
  assert.match(empty.message, /Email is required/)

  const wrong = await Member.create({ name: 'A', email: 'not-an-email', membershipType: 'gold', active: 'maybe' }).catch((err) => err)
  assert.equal(wrong.name, 'ValidationError')

  const huge = new Member({ name: 'N'.repeat(81), email: 'huge@example.com' })
  await assert.rejects(() => huge.validate(), /Member name must be 80 characters or fewer/)
})

test('Loan schema defaults, overdue/fine/status virtuals and date validation', async () => {
  const book = await makeBook()
  const member = await makeMember()
  const loan = await Loan.create({ book: book._id, member: member._id })
  assert.equal(loan.status, 'active')
  assert.equal(loan.isReturned, false)
  assert.equal(loan.isOverdue, false)
  assert.equal(loan.fine, 0)
  assert.ok(loan.dueDate > loan.borrowedAt)

  const overdue = await Loan.create({
    book: book._id,
    member: member._id,
    borrowedAt: new Date(Date.now() - 20 * 86400000),
    dueDate: new Date(Date.now() - 4.5 * 86400000),
  })
  assert.equal(overdue.isOverdue, true)
  assert.equal(overdue.status, 'overdue')
  assert.equal(overdue.overdueDays, 5)
  assert.equal(overdue.fine, 2.5)

  overdue.returnedAt = new Date()
  assert.equal(overdue.status, 'returned')
  assert.equal(overdue.isReturned, true)
  assert.equal(overdue.isOverdue, false)

  const badDates = new Loan({
    book: book._id,
    member: member._id,
    borrowedAt: new Date(),
    dueDate: new Date(Date.now() - 86400000),
  })
  await assert.rejects(() => badDates.validate(), /Due date must be after the borrow date/)

  const missing = new Loan({})
  await assert.rejects(() => missing.validate(), /Book is required/)
})

test('book endpoints list, filter, create, reject duplicates and edge cases', async () => {
  let res = await request('/books', 'POST', {
    title: '  The Pragmatic Programmer  ',
    author: 'Andrew Hunt',
    isbn: '978-0-201-61622-4',
    copies: 2,
    category: 'non-fiction',
  })
  assert.equal(res.status, 201)
  const created = await res.json()
  assert.equal(created.title, 'The Pragmatic Programmer')
  assert.equal(created.isbn, '9780201616224')
  assert.equal(created.availableCopies, 2)

  res = await request('/books', 'POST', { title: 'Duplicate', author: 'Someone', isbn: '9780201616224' })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'ISBN already exists')

  res = await request('/books?search=pragmatic&category=non-fiction')
  assert.equal((await res.json()).length, 1)

  res = await request('/books', 'POST', {})
  assert.equal(res.status, 400)
  assert.match((await res.json()).error, /Title is required/)

  res = await request('/books', 'POST', { title: 42, author: 'Ali', isbn: '1234567890' })
  assert.equal(res.status, 400)

  res = await request('/books', 'POST', { title: 'x'.repeat(121), author: 'Ali', isbn: '1234567890' })
  assert.equal(res.status, 400)
  assert.match((await res.json()).error, /Title must be 120 characters or fewer/)

  res = await request('/books', 'POST', { title: 'Valid Title', author: 'Ali', isbn: '1234567890', copies: 'many' })
  assert.equal(res.status, 400)

  res = await request('/books/not-an-object-id')
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid _id')

  res = await request('/books/000000000000000000000000')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Book not found')

  res = await request('/books', 'POST', '{"title": ')
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid JSON body')

  res = await request('/books', 'POST', { title: 'x'.repeat(30000), author: 'Ali', isbn: '1234567890' })
  assert.equal(res.status, 413)
  assert.ok(logs.some((entry) => entry.level === 'warn' && entry.status === 400))
})

test('member endpoints enforce unique email and edge-case validation', async () => {
  let res = await request('/members', 'POST', { name: 'Ayesha Khan', email: 'Ayesha@Example.com', membershipType: 'premium' })
  assert.equal(res.status, 201)
  const member = await res.json()
  assert.equal(member.email, 'ayesha@example.com')
  assert.equal(member.initials, 'AK')
  assert.equal(member.membershipLabel, 'Premium member')

  res = await request('/members', 'POST', { name: 'Second', email: 'ayesha@example.com' })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'Email already registered')

  res = await request('/members', 'POST', { name: '', email: 'bad' })
  assert.equal(res.status, 400)

  res = await request('/members', 'POST', { name: 'N'.repeat(81), email: 'huge@example.com' })
  assert.equal(res.status, 400)

  res = await request('/members')
  assert.equal((await res.json()).length, 1)
})

test('loan flow updates availability, populates relations and handles conflicts', async () => {
  const book = await makeBook({ copies: 1 })
  const member = await makeMember()
  const inactive = await makeMember({ name: 'Inactive User', email: 'inactive@example.com', active: false })

  let res = await request('/loans', 'POST', { book: book.id, member: member.id })
  assert.equal(res.status, 201)
  const loan = await res.json()
  assert.equal(loan.book.title, 'Clean Code')
  assert.equal(loan.member.email, 'ayesha@example.com')
  assert.equal(loan.status, 'active')

  assert.equal((await Book.findById(book._id)).availableCopies, 0)

  res = await request('/loans', 'POST', { book: book.id, member: member.id })
  assert.equal(res.status, 409)

  const other = await makeMember({ name: 'Other Reader', email: 'other@example.com' })
  res = await request('/loans', 'POST', { book: book.id, member: other.id })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'No copies available')

  res = await request('/loans', 'POST', { book: book.id, member: inactive.id })
  assert.equal(res.status, 409)

  res = await request('/loans', 'POST', { book: 'not-an-id', member: member.id })
  assert.equal(res.status, 400)

  res = await request('/loans', 'POST', { book: book.id })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Book and member ids are required')

  res = await request('/loans?status=active')
  const list = await res.json()
  assert.equal(list.length, 1)
  assert.equal(list[0].book.isbn, '9780132350884')

  res = await request(`/loans/${loan.id}/return`, 'PATCH')
  assert.equal(res.status, 200)
  const returned = await res.json()
  assert.equal(returned.status, 'returned')
  assert.ok(returned.returnedAt)
  assert.equal((await Book.findById(book._id)).availableCopies, 1)

  res = await request(`/loans/${loan.id}/return`, 'PATCH')
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'Loan already returned')

  res = await request(`/members/${member.id}/loans`)
  assert.equal((await res.json()).length, 1)

  res = await request('/loans/not-an-id/return', 'PATCH')
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid _id')
})

test('unknown routes return JSON 404', async () => {
  const res = await request('/does-not-exist')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Route not found')
})
