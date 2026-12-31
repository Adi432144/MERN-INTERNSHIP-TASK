import mongoose from 'mongoose'

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: [true,'Patient is required'] },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: [true,'Doctor is required'] },
  appointmentDate: { type: Date, required: [true,'Appointment date is required'], validate: { validator: (v) => v instanceof Date && !Number.isNaN(v.getTime()), message: 'Appointment date is invalid' } },
  reason: { type: String, required: [true,'Reason is required'], trim: true, minlength: [3,'Reason must be at least 3 characters'], maxlength: [200,'Reason must be 200 characters or fewer'] },
  status: { type: String, enum: { values: ['booked','completed','cancelled'], message: 'Status is invalid' }, default: 'booked' },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })

appointmentSchema.virtual('isUpcoming').get(function () {
  return this.status === 'booked' && this.appointmentDate > new Date()
})

appointmentSchema.index({ doctor: 1, appointmentDate: 1 }, { unique: true, partialFilterExpression: { status: 'booked' } })

export default mongoose.model('Appointment', appointmentSchema)
