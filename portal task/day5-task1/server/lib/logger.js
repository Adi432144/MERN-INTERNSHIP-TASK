const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 }

/**
 * Tiny structured JSON logger. Logs never throw and never stop the server.
 */
export function createLogger({ level = process.env.LOG_LEVEL || 'info', stream = console } = {}) {
  const threshold = LEVELS[level] ?? LEVELS.info

  const write = (lvl, message, meta = {}) => {
    if ((LEVELS[lvl] ?? 0) < threshold) return
    const entry = { time: new Date().toISOString(), level: lvl, message, ...meta }
    let line
    try {
      line = JSON.stringify(entry)
    } catch {
      line = JSON.stringify({ time: entry.time, level: lvl, message })
    }
    const sink = lvl === 'error' ? stream.error : lvl === 'warn' ? stream.warn : stream.log
    try {
      sink?.call(stream, line)
    } catch {
      // Logging must never crash the process.
    }
  }

  return {
    debug: (message, meta) => write('debug', message, meta),
    info: (message, meta) => write('info', message, meta),
    warn: (message, meta) => write('warn', message, meta),
    error: (message, meta) => write('error', message, meta),
  }
}

export default createLogger()
