import 'dotenv/config'
import { createApp } from './app.js'
import { createLogger } from './lib/logger.js'
import { installProcessGuards } from './lib/processGuards.js'

const logger = createLogger()
installProcessGuards(logger)

const PORT = Number(process.env.PORT) || 5000
const app = createApp({ logger })

app.listen(PORT, () => {
  logger.info('Library API started', {
    port: PORT,
    env: process.env.NODE_ENV || 'development',
    url: `http://localhost:${PORT}`,
  })
})
