import jwt from 'jsonwebtoken'
import { config } from '../config.js'

/** Verifies the JWT from the configured httpOnly cookie header. */
export function auth(req, res, next) {
  const token = req.cookies?.[config.cookieName]
  if (!token) return next({ status: 401, message: 'Not authenticated' })

  try {
    const payload = jwt.verify(token, config.jwtSecret)
    req.user = { id: payload.id, role: payload.role }
    next()
  } catch {
    next({ status: 401, message: 'Invalid or expired token' })
  }
}

/** Role guard that must run after auth middleware. */
export function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return next({ status: 401, message: 'Not authenticated' })
    if (req.user.role !== role) return next({ status: 403, message: 'Librarian access required' })
    next()
  }
}
