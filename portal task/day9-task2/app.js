import express from 'express'
import { config } from './config.js'
import { createLogger } from './lib/logger.js'
import { createErrorHandler, notFound } from './middleware/errorHandler.js'
import { createStore } from './store.js'
import { createAppointmentsRouter } from './routes/appointments.js'

export function createApp({ logger = createLogger(), appConfig = config } = {}) {
  const app = express()
  const store = createStore({ maxAppointmentsPerDoctorDay: appConfig.maxAppointmentsPerDoctorDay })
  app.locals.logger = logger
  app.locals.config = appConfig
  app.locals.store = store

  app.use(express.json({ limit: appConfig.jsonLimit }))

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'hospital-api',
      app: appConfig.appName,
      env: appConfig.nodeEnv,
      maxAppointmentsPerDoctorDay: appConfig.maxAppointmentsPerDoctorDay,
    })
  })

  app.use('/api', createAppointmentsRouter(store))
  app.use(notFound)
  app.use(createErrorHandler(logger))
  return app
}
