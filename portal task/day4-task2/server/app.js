import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import compression from 'compression'

const CHANNELS = ['production', 'staging', 'preview']
const VERSION_PATTERN = /^v?\d+\.\d+\.\d+$/
const SEED_RELEASES = [
  {
    id: 2,
    version: 'v2.4.0',
    title: 'Realtime CRM sync',
    notes: 'Socket.IO broadcasts for company and contact changes.',
    channel: 'production',
    createdAt: '2026-12-18T09:00:00.000Z',
  },
  {
    id: 1,
    version: 'v2.3.1',
    title: 'Auth token rotation',
    notes: 'Refresh cookie hardening and session audit trail.',
    channel: 'staging',
    createdAt: '2026-12-15T13:30:00.000Z',
  },
]

const error = (message) => Object.assign(new Error(message), { status: 400 })

const parseOrigins = (value) =>
  String(value || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)

function validateRelease(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw error('Request body must be a JSON object')

  const version = typeof body.version === 'string' ? body.version.trim().toLowerCase() : ''
  if (!version) throw error('Version is required')
  if (!VERSION_PATTERN.test(version)) throw error('Version must look like v1.2.3')

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  if (!title) throw error('Title is required')
  if (title.length < 3) throw error('Title must be at least 3 characters')
  if (title.length > 80) throw error('Title must be 80 characters or fewer')

  if (body.notes !== undefined && body.notes !== null && typeof body.notes !== 'string') {
    throw error('Notes must be text')
  }
  const notes = typeof body.notes === 'string' ? body.notes.trim() : ''
  if (notes.length > 300) throw error('Notes must be 300 characters or fewer')

  const rawChannel = body.channel === undefined || body.channel === null ? 'staging' : body.channel
  const channel = typeof rawChannel === 'string' ? rawChannel.trim().toLowerCase() : ''
  if (!CHANNELS.includes(channel)) throw error('Channel must be production, staging, or preview')

  return { version, title, notes, channel }
}

export function createApp({ seed = true } = {}) {
  const app = express()
  const releases = seed ? SEED_RELEASES.map((release) => ({ ...release })) : []
  let nextId = releases.reduce((max, release) => Math.max(max, release.id), 0) + 1

  app.use(compression())
  app.use(cors({ origin: parseOrigins(process.env.CLIENT_ORIGIN), credentials: true }))
  app.use(express.json({ limit: '10kb' }))

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      env: process.env.NODE_ENV || 'development',
      uptime: Math.round(process.uptime()),
    })
  })

  app.get('/api/releases', (req, res) => {
    res.json(releases)
  })

  app.post('/api/releases', (req, res) => {
    const release = validateRelease(req.body)
    const duplicate = releases.some(
      (item) => item.version.toLowerCase() === release.version.toLowerCase()
    )
    if (duplicate) return res.status(409).json({ error: 'Version already exists' })

    const created = { id: nextId++, ...release, createdAt: new Date().toISOString() }
    releases.unshift(created)
    return res.status(201).json(created)
  })

  app.use((req, res, next) => next(Object.assign(new Error('Route not found'), { status: 404 })))

  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON body' })
    }
    if (err.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Request body is too large' })
    }
    if (err.status && Number.isInteger(err.status) && err.status < 500) {
      return res.status(err.status).json({ error: err.message })
    }
    console.error(err)
    return res.status(500).json({ error: 'Internal server error' })
  })

  return app
}
