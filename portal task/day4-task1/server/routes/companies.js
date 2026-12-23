import { Router } from 'express'
import Company from '../models/Company.js'

const router = Router()
const notify = (req) => req.app.get('io')?.emit('crm:changed')

router.get('/', async (req, res) => {
  res.json(await Company.find().sort({ createdAt: -1 }))
})

router.post('/', async (req, res) => {
  const company = await Company.create(req.body ?? {})
  notify(req)
  res.status(201).json(company)
})

export default router
