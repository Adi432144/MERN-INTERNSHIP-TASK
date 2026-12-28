export const notFound = (req, res, next) => next(Object.assign(new Error('Route not found'), { status: 404 }))

const DUPLICATES = { email: 'Email already registered', isbn: 'ISBN already exists' }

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
    } else if (err.name === 'ValidationError') {
      status = 400
      message = Object.values(err.errors || {})
        .map((item) => item.message)
        .join(', ')
    } else if (err.name === 'CastError') {
      status = 400
      message = `Invalid ${err.path}`
    } else if (err.code === 11000) {
      status = 409
      const field = Object.keys(err.keyValue || err.keyPattern || {})[0] || 'field'
      message = DUPLICATES[field] || `Duplicate ${field}`
    } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      status = 401
      message = 'Invalid or expired token'
    } else if (status >= 500) {
      message = 'Internal server error'
    }

    const meta = { method: req.method, path: req.originalUrl, status, reason: err.message }
    if (status >= 500) logger.error('Request failed', { ...meta, stack: err.stack })
    else logger.warn('Request rejected', meta)

    res.status(status).json({ error: message })
  }
}
