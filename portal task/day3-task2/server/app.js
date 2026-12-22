import express from 'express'

const app = express()
app.use(express.json())

const tasks = []
let nextId = 1

app.get('/api/tasks', (req, res) => res.json(tasks))

app.post('/api/tasks', (req, res) => {
  const title = req.body?.title
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'Task title is required' })
  }
  if (title.trim().length < 3) {
    return res.status(400).json({ error: 'Task title must be at least 3 characters' })
  }
  const task = { id: nextId++, title: title.trim(), done: false }
  tasks.push(task)
  res.status(201).json(task)
})

app.use((req, res) => res.status(404).json({ error: 'Route not found' }))

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' })
  res.status(500).json({ error: 'Internal server error' })
})

export default app
