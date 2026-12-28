export const notFound = (req, res, next) =>
  next(Object.assign(new Error('Route not found'), { status: 404 }))

/**
 * Global error handler: logs what went wrong and returns clean JSON.
 * Server never crashes because Express catches sync/async route errors here.
 */
export function createErrorHandler(logger) {
  return (err, req, res, next) => {
    if (res.headersSent) return next(err)

    let status = err.status || err.statusCode || 500
    let message = err.message || 'Internal server error'

    if (err.type === 'entity.parse.failed') {
      status = 400
      message = 'Invalid JSON body'
    } else if (err.type === 'entity.too.large') {
      status = 413
      message = 'Request body is too large'
    } else if (status >= 500) {
      message = 'Internal server error'
    }

    const meta = { method: req.method, path: req.originalUrl, status, reason: err.message }
    if (status >= 500) logger.error('Request failed', { ...meta, stack: err.stack })
    else logger.warn('Request rejected', meta)

    res.status(status).json({ error: message })
  }
}
