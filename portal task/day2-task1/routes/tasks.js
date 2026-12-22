import { Router } from 'express'
import Task from '../models/Task.js'

const router = Router()

router.get('/', async (req, res) => {
  res.json(await Task.find().populate('owner', 'name email'))
})

router.post('/', async (req, res) => {
  const task = await Task.create(req.body)
  res.status(201).json(task.toJSON())
})

export default router
