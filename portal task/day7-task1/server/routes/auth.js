import { Router } from 'express'
import User from '../models/User.js'
import { auth } from '../middleware/auth.js'
import { validateLogin, validateRegister } from '../middleware/validate.js'
import { clearSessionCookie, setSessionCookie } from '../lib/session.js'

const router = Router()

router.post('/register', validateRegister, async (req, res) => {
  const { name, email, password, role } = req.validRegister
  const existing = await User.findOne({ email })
  if (existing) return res.status(409).json({ error: 'Email already registered' })

  const user = await User.create({ name, email, password, role })
  setSessionCookie(res, user)
  req.app.locals.logger?.info('User registered', { id: user.id, role: user.role })
  res.status(201).json({ user })
})

router.post('/login', validateLogin, async (req, res) => {
  const { email, password } = req.validLogin
  const user = await User.findOne({ email }).select('+password')
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }
  setSessionCookie(res, user)
  req.app.locals.logger?.info('User logged in', { id: user.id, role: user.role })
  res.json({ user })
})

router.post('/logout', (req, res) => {
  clearSessionCookie(res)
  res.json({ message: 'Logged out' })
})

router.get('/me', auth, async (req, res, next) => {
  const user = await User.findById(req.user.id)
  if (!user) return next({ status: 401, message: 'User not found' })
  res.json({ user })
})

export default router
