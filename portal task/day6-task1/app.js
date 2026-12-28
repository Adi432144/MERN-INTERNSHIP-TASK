import 'dotenv/config'
import express from 'express'
import { createLogger } from './lib/logger.js'
import { createErrorHandler, notFound } from './middleware/errorHandler.js'
import booksRouter from './routes/books.js'
import membersRouter from './routes/members.js'
import loansRouter from './routes/loans.js'

export function createApp({ logger = createLogger() } = {}) {
  const app = express()
  app.locals.logger = logger

  app.use(express.json({ limit: '20kb' }))

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'library-models-api', env: process.env.NODE_ENV || 'development' })
  })

  app.use('/api/books', booksRouter)
  app.use('/api/members', membersRouter)
  app.use('/api/loans', loansRouter)

  app.use(notFound)
  app.use(createErrorHandler(logger))
  return app
}

export default createApp()
