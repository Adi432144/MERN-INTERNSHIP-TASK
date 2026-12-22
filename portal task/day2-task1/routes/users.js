import { Router } from 'express'
import User from '../models/User.js'

const router = Router()

router.get('/', async (req, res) => {
  res.json(await User.find().select('-password'))
})

router.post('/', async (req, res) => {
  const user = await User.create(req.body)
  const { password, ...safe } = user.toJSON()
  res.status(201).json(safe)
})

export default router
