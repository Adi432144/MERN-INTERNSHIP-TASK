import { Router } from 'express'
import Shelf from '../models/Shelf.js'
import { validateShelf } from '../middleware/validate.js'

const createShelvesRouter = ({ notify }) => {
  const router = Router()

  router.get('/', async (req, res, next) => {
    try {
      const shelves = await Shelf.find().sort({ createdAt: -1 })
      res.json(shelves)
    } catch (err) {
      next(err)
    }
  })

  router.post('/', validateShelf, async (req, res, next) => {
    try {
      const shelf = await Shelf.create(req.validShelf)
      notify('shelf:created')
      req.app.locals.logger?.info('Shelf created', { id: shelf.id, name: shelf.name })
      res.status(201).json(shelf)
    } catch (err) {
      next(err)
    }
  })

  return router
}

export default createShelvesRouter
