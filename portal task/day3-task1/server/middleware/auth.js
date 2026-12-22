import jwt from 'jsonwebtoken'

export default function auth(req, res, next) {
  const token = req.cookies?.token
  if (!token) return next({ status: 401, message: 'Not authenticated' })
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret')
    req.userId = id
    next()
  } catch {
    next({ status: 401, message: 'Invalid or expired token' })
  }
}
