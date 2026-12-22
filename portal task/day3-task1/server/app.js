import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import authRoutes from './routes/auth.js'
import auth from './middleware/auth.js'

const app = express()
app.use(express.json())
app.use(cookieParser())

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.use('/api/auth', authRoutes)
app.get('/api/protected', auth, (req, res) => res.json({ message: 'You are authorized', userId: req.userId }))

app.use((req, res, next) => next({ status: 404, message: 'Route not found' }))

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' })
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(', ') })
  }
  if (err.code === 11000) return res.status(409).json({ error: 'Email already registered' })
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

export default app
