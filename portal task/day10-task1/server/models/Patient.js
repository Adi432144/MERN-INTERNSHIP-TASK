import mongoose from 'mongoose'

const patientSchema = new mongoose.Schema({
  name: { type: String, required: [true,'Patient name is required'], trim: true, minlength: [2,'Patient name must be at least 2 characters'], maxlength: [80,'Patient name must be 80 characters or fewer'] },
  phone: { type: String, required: [true,'Phone number is required'], trim: true, match: [/^[0-9+-s()]{7,20}$/,'Phone number format is invalid'] },
  dob: { type: Date, required: [true,'Date of birth is required'], validate: { validator: (v) => v instanceof Date && !Number.isNaN(v.getTime()) && v < new Date(), message: 'Date of birth must be in the past' } },
  notes: { type: String, trim: true, maxlength: [300,'Notes must be 300 characters or fewer'], default: '' },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })

patientSchema.virtual('age').get(function () {
  if (!this.dob) return null
  const now = new Date()
  let age = now.getFullYear() - this.dob.getFullYear()
  const m = now.getMonth() - this.dob.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < this.dob.getDate())) age -= 1
  return age
})

export default mongoose.model('Patient', patientSchema)
