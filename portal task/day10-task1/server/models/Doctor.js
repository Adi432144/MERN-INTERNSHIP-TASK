import mongoose from 'mongoose'

const doctorSchema = new mongoose.Schema({
  name: { type: String, required: [true,'Doctor name is required'], trim: true, minlength: [2,'Doctor name must be at least 2 characters'], maxlength: [80,'Doctor name must be 80 characters or fewer'] },
  specialty: { type: String, required: [true,'Specialty is required'], trim: true, minlength: [2,'Specialty must be at least 2 characters'], maxlength: [60,'Specialty must be 60 characters or fewer'] },
  room: { type: String, required: [true,'Room is required'], trim: true, match: [/^[A-Za-z0-9-]{1,20}$/,'Room format is invalid'] },
  email: { type: String, required: [true,'Email is required'], trim: true, lowercase: true, match: [/^[^s@]+@[^s@]+.[^s@]+$/,'Email is invalid'] },
  active: { type: Boolean, default: true },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } })

doctorSchema.virtual('label').get(function () { return `${this.name} (${this.specialty})` })
doctorSchema.index({ email: 1 }, { unique: true })

export default mongoose.model('Doctor', doctorSchema)
