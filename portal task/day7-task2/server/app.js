import 'dotenv/config'
import express from 'express'
import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createErrorHandler, notFound } from './middleware/errorHandler.js'
import { createStore } from './store.js'
import { createBooksRouter } from './routes/books.js'
import { createMembersRouter } from './routes/members.js'
import { createLoansRouter } from './routes/loans.js'

export function createApp({ logger = createLogger(), appConfig = config, seed = true, now } = {}) {
  const app = express()
  const store = createStore({
    borrowDays: appConfig.borrowDays,
    finePerDay: appConfig.finePerDay,
    seed,
    now,
  })

  app.locals.logger = logger
  app.locals.config = appConfig
  app.locals.store = store

  app.use(express.json({ limit: appConfig.jsonLimit }))

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'library-hub-api',
      env: appConfig.nodeEnv,
      policy: { borrowDays: appConfig.borrowDays, finePerDay: appConfig.finePerDay, maxCopies: appConfig.maxCopies },
    })
  })

  app.use('/api/books', createBooksRouter(store))
  app.use('/api/members', createMembersRouter(store))
  app.use('/api/loans', createLoansRouter(store))

  app.use(notFound)
  app.use(createErrorHandler(logger))
  return app
}
