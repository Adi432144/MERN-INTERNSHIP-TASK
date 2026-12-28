import 'dotenv/config'
import mongoose from 'mongoose'
import { config } from './config.js'
import { createApp } from './app.js'
import { createLogger } from './lib/logger.js'

const logger = createLogger()

process.on('uncaughtException', (err) => logger.error('Uncaught exception (process kept alive)', { error: err.message }))
process.on('unhandledRejection', (reason) => logger.error('Unhandled rejection (process kept alive)', { error: String(reason) }))

mongoose
  .connect(config.mongoUri)
  .then(() => {
    const app = createApp({ logger })
    app.listen(config.port, () => {
      logger.info('Library auth API started', {
        port: config.port,
        env: config.nodeEnv,
        cookieName: config.cookieName,
        tokenTtl: config.jwtExpiresIn,
      })
    })
  })
  .catch((err) => {
    logger.error('MongoDB connection failed', { error: err.message })
    process.exit(1)
  })
