import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import usersRouter from './routes/users.js'
import tasksRouter from './routes/tasks.js'

const app = express()
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.use('/api/users', usersRouter)
app.use('/api/tasks', tasksRouter)

app.use((req, res, next) => next({ status: 404, message: 'Route not found' }))

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON body' })
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(', ') })
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: `Duplicate ${Object.keys(err.keyValue).join(', ')}` })
  }
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

const PORT = process.env.PORT || 5000
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/day2'

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`))
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message)
    process.exit(1)
  })
