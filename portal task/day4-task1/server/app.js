import 'dotenv/config'
import express from 'express'
import companiesRouter from './routes/companies.js'
import contactsRouter from './routes/contacts.js'

const app = express()
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.use('/api/companies', companiesRouter)
app.use('/api/contacts', contactsRouter)

app.use((req, res, next) => next({ status: 404, message: 'Route not found' }))

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' })
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(', ') })
  }
  if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid id' })
  if (err.code === 11000) return res.status(409).json({ error: 'Email already exists' })
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

export default app
