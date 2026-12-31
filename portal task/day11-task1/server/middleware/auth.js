import jwt from 'jsonwebtoken'
import { config } from '../config.js'
import User from '../models/User.js'

export function signToken(user){
  return jwt.sign({ sub: String(user._id), role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn })
}

export function setAuthCookie(res, token){
  res.cookie('token', token, { httpOnly:true, sameSite:'lax', secure: config.cookieSecure, maxAge: 60*60*1000, path:'/' })
}
export function clearAuthCookie(res){
  res.clearCookie('token', { httpOnly:true, sameSite:'lax', secure: config.cookieSecure, path:'/' })
}

export async function requireAuth(req,res,next){
  try {
    const token = req.cookies?.token
    if(!token) return next(Object.assign(new Error('Authentication required'), {status:401}))
    const payload = jwt.verify(token, config.jwtSecret)
    const user = await User.findById(payload.sub).select('name email role')
    if(!user) return next(Object.assign(new Error('Authentication required'), {status:401}))
    req.user = user
    next()
  } catch (err) {
    if(err.name==='JsonWebTokenError' || err.name==='TokenExpiredError') return next(Object.assign(new Error('Authentication required'), {status:401}))
    next(err)
  }
}

export function requireRole(...roles){
  return (req,res,next)=>{
    if(!req.user) return next(Object.assign(new Error('Authentication required'), {status:401}))
    if(!roles.includes(req.user.role)) return next(Object.assign(new Error('Forbidden'), {status:403}))
    next()
  }
}
