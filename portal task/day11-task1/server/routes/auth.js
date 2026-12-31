import { Router } from 'express'
import bcrypt from 'bcryptjs'
import rateLimit from 'express-rate-limit'
import User from '../models/User.js'
import { signToken, setAuthCookie, clearAuthCookie, requireAuth } from '../middleware/auth.js'

const bad=(s,m)=>Object.assign(new Error(m),{status:s})
const emailOk=(v)=>/^[^s@]+@[^s@]+.[^s@]+$/.test(v)
const safeUser=(u)=>({id:String(u._id),name:u.name,email:u.email,role:u.role})

export function createAuthRouter(){
  const r = Router()
  const limiter = rateLimit({ windowMs: 15*60*1000, max: 50, standardHeaders:true, legacyHeaders:false, message:{error:'Too many requests, try again later'} })
  r.use(limiter)

  r.post('/register', async (req,res,next)=>{
    try{
      const name=String(req.body?.name||'').trim()
      const email=String(req.body?.email||'').trim().toLowerCase()
      const password=String(req.body?.password||'')
      if(!name || name.length<2) throw bad(400,'Name is required (min 2 chars)')
      if(!emailOk(email)) throw bad(400,'A valid email is required')
      if(password.length < 8) throw bad(400,'Password must be at least 8 characters')
      if(password.length > 128) throw bad(400,'Password is too long')
      const existing = await User.findOne({email})
      if(existing) throw bad(409,'Email is already registered')
      const passwordHash = await bcrypt.hash(password, 10)
      const user = await User.create({ name, email, passwordHash, role:'staff' }) // role not user-controlled
      const token = signToken(user)
      setAuthCookie(res, token)
      res.status(201).json({ user: safeUser(user) })
    }catch(err){ next(err) }
  })

  r.post('/login', async (req,res,next)=>{
    try{
      const email=String(req.body?.email||'').trim().toLowerCase()
      const password=String(req.body?.password||'')
      if(!emailOk(email) || !password) throw bad(400,'Email and password are required')
      const user = await User.findOne({email})
      if(!user) throw bad(401,'Invalid email or password')
      const ok = await bcrypt.compare(password, user.passwordHash)
      if(!ok) throw bad(401,'Invalid email or password')
      const token = signToken(user)
      setAuthCookie(res, token)
      res.json({ user: safeUser(user) })
    }catch(err){ next(err) }
  })

  r.post('/logout', (req,res)=>{ clearAuthCookie(res); res.json({ok:true}) })
  r.get('/me', requireAuth, (req,res)=> res.json({ user: safeUser(req.user) }))
  return r
}
