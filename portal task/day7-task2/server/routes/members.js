import { Router } from 'express'

export function createMembersRouter(store) {
  const router = Router()
  router.get('/', (req, res) => res.json(store.listMembers()))
  return router
}
