import jwt from 'jsonwebtoken'
import { config } from '../config.js'

export const cookieBaseOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: config.cookieSecure,
  path: '/',
})

export const signToken = (user) =>
  jwt.sign({ id: user._id.toString(), role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn })

export const setSessionCookie = (res, user) => {
  res.cookie(config.cookieName, signToken(user), {
    ...cookieBaseOptions(),
    maxAge: config.cookieMaxAgeMs,
  })
}

export const clearSessionCookie = (res) => res.clearCookie(config.cookieName, cookieBaseOptions())
