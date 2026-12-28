import { config } from '../config.js'

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 }

export function createLogger({ level = config.logLevel, stream = console } = {}) {
  const threshold = LEVELS[level] ?? LEVELS.info
  const write = (lvl, message, meta = {}) => {
    if ((LEVELS[lvl] ?? 0) < threshold) return
    const entry = { time: new Date().toISOString(), level: lvl, message, ...meta }
    let line
    try { line = JSON.stringify(entry) } catch { line = JSON.stringify({ time: entry.time, level: lvl, message }) }
    const sink = lvl === 'error' ? stream.error : lvl === 'warn' ? stream.warn : stream.log
    try { sink?.call(stream, line) } catch { /* logging must never crash */ }
  }
  return {
    debug: (m, meta) => write('debug', m, meta),
    info: (m, meta) => write('info', m, meta),
    warn: (m, meta) => write('warn', m, meta),
    error: (m, meta) => write('error', m, meta),
  }
}

export default createLogger()
