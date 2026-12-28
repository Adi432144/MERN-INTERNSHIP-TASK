import 'dotenv/config'
import { config } from './config.js'
import { createApp } from './app.js'

const app = createApp({ appConfig: config })

app.listen(config.port, () => {
  console.log(JSON.stringify({ time: new Date().toISOString(), level: 'info', message: 'Library catalog API started', port: config.port, env: config.nodeEnv }))
})
