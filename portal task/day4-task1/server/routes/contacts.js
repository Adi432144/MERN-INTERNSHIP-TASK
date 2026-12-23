import { Router } from 'express'
import mongoose from 'mongoose'
import Contact from '../models/Contact.js'
import Company from '../models/Company.js'

const router = Router()
const notify = (req) => req.app.get('io')?.emit('crm:changed')
const companyFields = 'name industry'

const validCompany = async (id) =>
  mongoose.isValidObjectId(id) && Boolean(await Company.exists({ _id: id }))

router.get('/', async (req, res) => {
  const contacts = await Contact.find().sort({ createdAt: -1 }).populate('company', companyFields)
  res.json(contacts)
})

router.post('/', async (req, res) => {
  const body = req.body ?? {}
  if (body.company && !(await validCompany(body.company))) {
    return res.status(400).json({ error: 'Selected company does not exist' })
  }
  const contact = await Contact.create(body)
  await contact.populate('company', companyFields)
  notify(req)
  res.status(201).json(contact)
})

router.patch('/:id', async (req, res) => {
  const body = req.body ?? {}
  if (body.company !== undefined && !(await validCompany(body.company))) {
    return res.status(400).json({ error: 'Selected company does not exist' })
  }
  const allowed = ['name', 'email', 'phone', 'company', 'status']
  const updates = Object.fromEntries(Object.entries(body).filter(([key]) => allowed.includes(key)))
  const contact = await Contact.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: 'after',
    runValidators: true,
  }).populate('company', companyFields)
  if (!contact) return res.status(404).json({ error: 'Contact not found' })
  notify(req)
  res.json(contact)
})

router.delete('/:id', async (req, res) => {
  const contact = await Contact.findByIdAndDelete(req.params.id)
  if (!contact) return res.status(404).json({ error: 'Contact not found' })
  notify(req)
  res.json({ message: 'Contact deleted' })
})

export default router
