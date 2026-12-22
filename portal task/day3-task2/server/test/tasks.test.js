import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import app from '../app.js'

let server, base

before(async () => {
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}/api`
})

after(() => server.close())

const send = (path, method, body) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

test('tasks API validates input and creates tasks', async () => {
  let res = await send('/tasks', 'GET')
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), [])

  res = await send('/tasks', 'POST', { title: '  ' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Task title is required')

  res = await send('/tasks', 'POST', { title: 'ab' })
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Task title must be at least 3 characters')

  res = await send('/tasks', 'POST', { title: '  Learn hooks  ' })
  assert.equal(res.status, 201)
  assert.deepEqual(await res.json(), { id: 1, title: 'Learn hooks', done: false })

  res = await send('/tasks', 'GET')
  assert.deepEqual(await res.json(), [{ id: 1, title: 'Learn hooks', done: false }])

  res = await send('/nope', 'GET')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Route not found')
})
