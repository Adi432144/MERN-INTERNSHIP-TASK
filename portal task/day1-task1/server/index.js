import 'dotenv/config'
import express from 'express'

const app = express()
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ message: 'API is running' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`))
