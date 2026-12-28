import 'dotenv/config'
import { createServer } from 'node:http'
import mongoose from 'mongoose'
import { Server } from 'socket.io'
import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createApp } from './app.js'

const logger = createLogger()

process.on('uncaughtException', (err) => logger.error('Uncaught exception (process kept alive)', { error: err.message }))
process.on('unhandledRejection', (reason) => logger.error('Unhandled rejection (process kept alive)', { error: String(reason) }))

const httpServer = createServer(createApp({ logger }))
const io = new Server(httpServer, { cors: { origin: config.clientOrigin } })

io.on('connection', (socket) => {
  logger.debug('Socket client connected', { id: socket.id })
  socket.on('disconnect', () => logger.debug('Socket client disconnected', { id: socket.id }))
})

const broadcast = (event) => io.emit('library:changed', { event })

const app = createApp({ logger, notify: broadcast })
httpServer.removeAllListeners('request')
httpServer.on('request', app)

mongoose
  .connect(config.mongoUri)
  .then(() => {
    httpServer.listen(config.port, () => {
      logger.info('Library CRM API started', { port: config.port, env: config.nodeEnv, socket: true })
    })
  })
  .catch((err) => {
    logger.error('MongoDB connection failed', { error: err.message })
    process.exit(1)
  })
