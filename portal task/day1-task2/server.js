import 'dotenv/config'
import express from 'express'
import itemsRouter from './routes/items.js'

const app = express()
app.use(express.json())

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.use('/api/items', itemsRouter)

app.use((req, res, next) => next({ status: 404, message: 'Route not found' }))

app.use((err, req, res, next) => {
  const status = err.status || (err.type === 'entity.parse.failed' ? 400 : 500)
  const message =
    err.type === 'entity.parse.failed' ? 'Invalid JSON body' : err.message || 'Internal server error'
  res.status(status).json({ error: message })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`))
