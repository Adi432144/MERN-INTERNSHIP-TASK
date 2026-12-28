import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import mongoose from 'mongoose'
import { Server } from 'socket.io'
import { io as ioClient } from 'socket.io-client'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { createApp } from '../app.js'
import Shelf from '../models/Shelf.js'
import Book from '../models/Book.js'

let mongo, httpServer, io, base
const events = []
const logger = {
  debug: () => {},
  info: (message, meta = {}) => events.push({ level: 'info', message, ...meta }),
  warn: (message, meta = {}) => events.push({ level: 'warn', message, ...meta }),
  error: (message, meta = {}) => events.push({ level: 'error', message, ...meta }),
}

before(async () => {
  mongo = await MongoMemoryServer.create()
  await mongoose.connect(mongo.getUri('day8_crm_test'))
  await Promise.all([Shelf.init(), Book.init()])
  httpServer = createServer(createApp({ logger, notify: (event) => io?.emit('library:changed', { event }) }))
  io = new Server(httpServer, { cors: { origin: '*' } })
  httpServer.listen(0)
  await new Promise((resolve) => httpServer.once('listening', resolve))
  base = `http://127.0.0.1:${httpServer.address().port}/api`
})

after(async () => {
  await io.close()
  httpServer.close()
  await mongoose.disconnect()
  await mongo.stop()
})

beforeEach(async () => {
  await Promise.all([Book.deleteMany({}), Shelf.deleteMany({})])
})

const request = (path, { method = 'GET', body } = {}) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })

const createShelf = (overrides = {}) =>
  request('/shelves', { method: 'POST', body: { name: 'Fiction A', location: 'Wall 1', ...overrides } }).then((res) =>
    res.json().then((data) => ({ status: res.status, data }))
  )

const createBook = (shelfId, overrides = {}) =>
  request('/books', {
    method: 'POST',
    body: {
      title: 'The Pragmatic Programmer',
      author: 'Andrew Hunt',
      isbn: '9780201616224',
      copies: 3,
      category: 'non-fiction',
      shelf: shelfId,
      ...overrides,
    },
  }).then((res) => res.json().then((data) => ({ status: res.status, data })))

test('health, shelf listing and book listing respond before any data exists', async () => {
  let res = await request('/health')
  assert.equal(res.status, 200)
  assert.equal((await res.json()).service, 'library-crm-api')

  res = await request('/shelves')
  assert.deepEqual(await res.json(), [])

  res = await request('/books')
  assert.deepEqual(await res.json(), [])
})

test('shelf and book validation return clear errors for empty, wrong-type and large input', async () => {
  let res = await request('/shelves', { method: 'POST', body: {} })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Shelf name is required')

  const cases = [
    [{ name: 42, location: 'Wall 1' }, 'Shelf name must be a string'],
    [{ name: 'A' }, 'Shelf name must be at least 2 characters'],
    [{ name: 'x'.repeat(61) }, 'Shelf name must be 60 characters or fewer'],
    [[], 'Request body must be a JSON object'],
  ]
  for (const [body, message] of cases) {
    res = await request('/shelves', { method: 'POST', body })
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.equal((await res.json()).error, message)
  }

  const badBooks = [
    [{}, 'Title is required'],
    [{ title: 99, author: 'Ali', isbn: '1234567890', shelf: 'x' }, 'Title must be a string'],
    [{ title: 'x'.repeat(121), author: 'Ali', isbn: '1234567890', shelf: 'x' }, 'Title must be 120 characters or fewer'],
    [{ title: 'Valid', author: ['Ali'], isbn: '1234567890', shelf: 'x' }, 'Author must be a string'],
    [{ title: 'Valid', author: 'Ali', isbn: 123, shelf: 'x' }, 'ISBN must be a string'],
    [{ title: 'Valid', author: 'Ali', isbn: 'abc', shelf: 'x' }, 'ISBN must be 10-17 characters using digits, X, hyphens or spaces'],
    [{ title: 'Valid', author: 'Ali', isbn: '1234567890', copies: 'many', shelf: 'x' }, 'Copies must be a number'],
    [{ title: 'Valid', author: 'Ali', isbn: '1234567890', copies: 2.5, shelf: 'x' }, 'Copies must be a whole number'],
    [{ title: 'Valid', author: 'Ali', isbn: '1234567890', copies: 501, shelf: 'x' }, 'Copies must be between 0 and 500'],
    [{ title: 'Valid', author: 'Ali', isbn: '1234567890', category: 'comics', shelf: 'x' }, 'Category must be one of: fiction, non-fiction, science, history, other'],
    [{ title: 'Valid', author: 'Ali', isbn: '1234567890' }, 'Shelf is required'],
  ]
  for (const [body, message] of badBooks) {
    res = await request('/books', { method: 'POST', body })
    assert.equal(res.status, 400, JSON.stringify(body))
    assert.equal((await res.json()).error, message)
  }

  res = await request('/books', { method: 'POST', body: { title: 'x'.repeat(30000), author: 'Ali', isbn: '1234567890', shelf: 'x' } })
  assert.equal(res.status, 413)
  assert.equal((await res.json()).error, 'Request body is too large')

  res = await request('/books', { method: 'POST', body: '{"title": ' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid JSON body')
})

test('books reference real shelves; relational listing is populated and searchable', async () => {
  let res2 = await request('/books', {
    method: 'POST',
    body: { title: 'Valid', author: 'Ali', isbn: '1234567890', shelf: new mongoose.Types.ObjectId().toString() },
  })
  assert.equal(res2.status, 400)
  assert.equal((await res2.json()).error, 'Selected shelf does not exist')

  const shelf = (await createShelf({ name: 'Science Bay' })).data
  const created = await createBook(shelf._id, { title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', category: 'science' })
  assert.equal(created.status, 201)
  assert.equal(created.data.shelf.name, 'Science Bay')
  assert.equal(created.data.shelf.location, 'Wall 1')
  assert.equal(created.data.isAvailable, true)

  await createBook(shelf._id, { title: 'Cosmos', author: 'Carl Sagan', isbn: '9780345539434', category: 'science', copies: 2 })
  await createShelf({ name: 'Novels' }).then((r) => createBook(r.data._id, { title: 'The Midnight Library', author: 'Matt Haig', isbn: '9780525559474', category: 'fiction' }))

  let list = await (await request('/books')).json()
  assert.equal(list.length, 3)
  assert.ok(list.every((book) => book.shelf && book.shelf.name))

  list = await (await request('/books?search=history of time')).json()
  assert.equal(list.length, 1)
  assert.equal(list[0].title, 'A Brief History of Time')

  list = await (await request(`/books?shelf=${shelf._id}`)).json()
  assert.equal(list.length, 2)
  assert.ok(list.every((book) => book.shelf.name === 'Science Bay'))
})

test('duplicate ISBN, updates, deletes and invalid ids are handled', async () => {
  const shelf = (await createShelf()).data
  const created = await createBook(shelf._id)
  assert.equal(created.status, 201)

  let res = await request('/books', { method: 'POST', body: { title: 'Another', author: 'Someone', isbn: '978-0-201-61622-4', shelf: shelf._id } })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'ISBN already exists')

  res = await request(`/books/${created.data._id}`, { method: 'PATCH', body: { copies: 0 } })
  assert.equal(res.status, 200)
  const updated = await res.json()
  assert.equal(updated.copies, 0)
  assert.equal(updated.isAvailable, false)

  res = await request(`/books/${created.data._id}`, { method: 'PATCH', body: { title: 'N' } })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Title must be at least 2 characters')

  res = await request(`/books/${created.data._id}`, { method: 'PATCH', body: {} })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'No valid fields to update')

  res = await request('/books/not-an-id', { method: 'PATCH', body: { copies: 5 } })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid id')

  res = await request('/books/not-an-id', { method: 'DELETE' })
  assert.equal(res.status, 400)

  res = await request(`/books/${created.data._id}`, { method: 'DELETE' })
  assert.equal(res.status, 200)
  res = await request(`/books/${created.data._id}`, { method: 'DELETE' })
  assert.equal(res.status, 404)

  res = await request('/missing')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Route not found')
  assert.ok(events.some((entry) => entry.level === 'warn' && entry.status === 404))
})

test('broadcasts library:changed over Socket.IO after mutations', async () => {
  const socket = ioClient(`http://127.0.0.1:${httpServer.address().port}`, { transports: ['websocket'] })
  await new Promise((resolve) => socket.on('connect', resolve))
  const received = []
  socket.on('library:changed', (payload) => received.push(payload))

  const shelf = (await createShelf({ name: 'Live Shelf' })).data
  await new Promise((resolve) => setTimeout(resolve, 50))
  assert.equal(received[0]?.event, 'shelf:created')

  const book = await createBook(shelf._id, { title: 'Live Book', isbn: '9780134757599' })
  await new Promise((resolve) => setTimeout(resolve, 50))
  assert.equal(received[1]?.event, 'book:created')

  await request(`/books/${book.data._id}`, { method: 'PATCH', body: { copies: 5 } })
  await request(`/books/${book.data._id}`, { method: 'DELETE' })
  await new Promise((resolve) => setTimeout(resolve, 50))
  assert.deepEqual(received.map((entry) => entry.event), ['shelf:created', 'book:created', 'book:updated', 'book:deleted'])

  socket.disconnect()
})
