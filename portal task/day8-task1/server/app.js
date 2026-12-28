import 'dotenv/config'
import express from 'express'
import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createErrorHandler, notFound } from './middleware/errorHandler.js'
import createShelvesRouter from './routes/shelves.js'
import createBooksRouter from './routes/books.js'

export function createApp({ logger = createLogger(), appConfig = config, notify = () => {} } = {}) {
  const app = express()
  app.locals.logger = logger
  app.locals.config = appConfig

  app.use(express.json({ limit: appConfig.jsonLimit }))

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'library-crm-api', env: appConfig.nodeEnv })
  })

  app.use('/api/shelves', createShelvesRouter({ notify }))
  app.use('/api/books', createBooksRouter({ notify }))

  app.use(notFound)
  app.use(createErrorHandler(logger))
  return app
}

export default createApp()
