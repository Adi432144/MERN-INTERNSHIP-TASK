import { Router } from 'express'
import { validateItem } from '../middleware/validate.js'

const router = Router()
const items = []

router.get('/', (req, res) => res.json(items))

router.get('/:id', (req, res, next) => {
  const item = items.find((i) => i.id === Number(req.params.id))
  if (!item) return next({ status: 404, message: 'Item not found' })
  res.json(item)
})

router.post('/', validateItem, (req, res) => {
  const item = { id: items.length + 1, title: req.body.title }
  items.push(item)
  res.status(201).json(item)
})

export default router
