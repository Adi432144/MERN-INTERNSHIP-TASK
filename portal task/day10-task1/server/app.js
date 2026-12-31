import express from 'express'
import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createErrorHandler, notFound } from './middleware/errorHandler.js'
import { createApiRouter } from './routes/api.js'

export function createApp({ logger = createLogger(), appConfig = config } = {}) {
  const app = express()
  app.locals.logger = logger
  app.locals.config = appConfig
  app.use(express.json({ limit: appConfig.jsonLimit }))
  app.use((req, res, next) => { const start = Date.now(); res.on('finish', () => logger.info('request', { method:req.method, path:req.originalUrl, status:res.statusCode, ms: Date.now()-start })); next(); })
  app.use('/api', createApiRouter(appConfig))
  app.use(notFound)
  app.use(createErrorHandler(logger))
  return app
}
