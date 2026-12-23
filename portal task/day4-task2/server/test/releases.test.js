import { test, before, after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createApp } from '../app.js'

let server, base

before(async () => {
  process.env.CLIENT_ORIGIN = 'http://localhost:5173,https://release-board.vercel.app'
  server = createApp({ seed: true }).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  base = `http://127.0.0.1:${server.address().port}/api`
})

after(() => {
  server.close()
})

beforeEach(() => {
  process.env.NODE_ENV = 'test'
})

const request = (path, method = 'GET', body, headers = {}) =>
  fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })

test('health reports the mapped NODE_ENV and uptime', async () => {
  const res = await request('/health')
  assert.equal(res.status, 200)
  const body = await res.json()
  assert.equal(body.status, 'ok')
  assert.equal(body.env, 'test')
  assert.equal(typeof body.uptime, 'number')

  process.env.NODE_ENV = 'production'
  const prod = await (await request('/health')).json()
  assert.equal(prod.env, 'production')
})

test('seeded releases are listed newest first and CORS allows mapped origins', async () => {
  const res = await request('/releases', 'GET', undefined, { Origin: 'http://localhost:5173' })
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173')
  const list = await res.json()
  assert.deepEqual(list.map((release) => release.version), ['v2.4.0', 'v2.3.1'])
  assert.equal(list[0].channel, 'production')

  const allowed = await request('/releases', 'GET', undefined, {
    Origin: 'https://release-board.vercel.app',
  })
  assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://release-board.vercel.app')

  const blocked = await request('/releases', 'GET', undefined, { Origin: 'https://evil.example' })
  assert.equal(blocked.headers.get('access-control-allow-origin'), null)
})

test('rejects invalid release payloads with clear 400 errors', async () => {
  const cases = [
    [{}, 'Version is required'],
    [{ version: '2.4' }, 'Version must look like v1.2.3'],
    [{ version: 'v3.0.0' }, 'Title is required'],
    [{ version: 'v3.0.0', title: 'ab' }, 'Title must be at least 3 characters'],
    [{ version: 'v3.0.0', title: 'x'.repeat(81) }, 'Title must be 80 characters or fewer'],
    [{ version: 'v3.0.0', title: 'Valid title', notes: 'x'.repeat(301) }, 'Notes must be 300 characters or fewer'],
    [{ version: 'v3.0.0', title: 'Valid title', channel: 'beta' }, 'Channel must be production, staging, or preview'],
    [[], 'Request body must be a JSON object'],
  ]

  for (const [body, message] of cases) {
    const res = await request('/releases', 'POST', body)
    assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(body).slice(0, 60)}`)
    assert.equal((await res.json()).error, message)
  }

  const list = await (await request('/releases')).json()
  assert.equal(list.length, 2)
})

test('creates a release, applies defaults, and blocks duplicate versions', async () => {
  process.env.NODE_ENV = 'production'
  let res = await request('/releases', 'POST', {
    version: '  v2.5.0  ',
    title: '  Bundle splitting  ',
    notes: '  Split vendor chunks for faster first paint.  ',
    channel: 'PRODUCTION',
  })
  assert.equal(res.status, 201)
  const created = await res.json()
  assert.equal(created.id, 3)
  assert.equal(created.version, 'v2.5.0')
  assert.equal(created.title, 'Bundle splitting')
  assert.equal(created.notes, 'Split vendor chunks for faster first paint.')
  assert.equal(created.channel, 'production')
  assert.ok(!Number.isNaN(Date.parse(created.createdAt)))

  res = await request('/releases', 'POST', { version: '2.6.0', title: 'Preview build' })
  assert.equal(res.status, 201)
  const staged = await res.json()
  assert.equal(staged.channel, 'staging')
  assert.equal(staged.notes, '')

  res = await request('/releases', 'POST', { version: 'V2.5.0', title: 'Duplicate version' })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).error, 'Version already exists')

  const list = await (await request('/releases')).json()
  assert.deepEqual(
    list.map((release) => release.version),
    ['2.6.0', 'v2.5.0', 'v2.4.0', 'v2.3.1']
  )
})

test('handles malformed JSON and unknown routes', async () => {
  let res = await request('/releases', 'POST', '{"version": ')
  assert.equal(res.status, 400)
  assert.equal((await res.json()).error, 'Invalid JSON body')

  res = await request('/missing')
  assert.equal(res.status, 404)
  assert.equal((await res.json()).error, 'Route not found')
})
