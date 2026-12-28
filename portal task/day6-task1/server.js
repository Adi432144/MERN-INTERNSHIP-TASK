import 'dotenv/config'
import mongoose from 'mongoose'
import { createApp } from './app.js'
import { createLogger } from './lib/logger.js'

const logger = createLogger()
const PORT = Number(process.env.PORT) || 5000
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/day6_library'

process.on('unhandledRejection', (reason) => logger.error('Unhandled rejection', { reason: String(reason) }))

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    const app = createApp({ logger })
    app.listen(PORT, () => {
      logger.info('Library models API started', { port: PORT, env: process.env.NODE_ENV || 'development' })
    })
  })
  .catch((err) => {
    logger.error('MongoDB connection failed', { error: err.message })
    process.exit(1)
  })
