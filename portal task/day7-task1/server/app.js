import 'dotenv/config'
import express from 'express'
import cookieParser from 'cookie-parser'
import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createErrorHandler, notFound } from './middleware/errorHandler.js'
import authRoutes from './routes/auth.js'
import booksRoutes from './routes/books.js'

export function createApp({ logger = createLogger() } = {}) {
  const app = express()
  app.locals.logger = logger

  app.use(express.json({ limit: config.jsonLimit }))
  app.use(cookieParser())

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'library-auth-api',
      env: config.nodeEnv,
      auth: { cookieName: config.cookieName, tokenTtl: config.jwtExpiresIn },
    })
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/books', booksRoutes)

  app.use(notFound)
  app.use(createErrorHandler(logger))
  return app
}

export default createApp()
