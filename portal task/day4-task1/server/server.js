import 'dotenv/config'
import { createServer } from 'node:http'
import mongoose from 'mongoose'
import { Server } from 'socket.io'
import app from './app.js'

const PORT = process.env.PORT || 5000
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/day4_crm'

const httpServer = createServer(app)
const io = new Server(httpServer)
app.set('io', io)

mongoose
  .connect(MONGODB_URI)
  .then(() => httpServer.listen(PORT, () => console.log(`Server on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message)
    process.exit(1)
  })
