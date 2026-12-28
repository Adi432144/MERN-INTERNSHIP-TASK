import 'dotenv/config'
import { config } from './config.js'
import { createApp } from './app.js'
import { createLogger } from './lib/logger.js'

const logger = createLogger()

process.on('uncaughtException', (err) => logger.error('Uncaught exception (process kept alive)', { error: err.message }))
process.on('unhandledRejection', (reason) => logger.error('Unhandled rejection (process kept alive)', { error: String(reason) }))

const app = createApp({ logger })
app.listen(config.port, () => {
  logger.info('Library Hub API started', {
    port: config.port,
    env: config.nodeEnv,
    borrowDays: config.borrowDays,
    finePerDay: config.finePerDay,
    maxCopies: config.maxCopies,
  })
})
