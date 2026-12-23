import mongoose from 'mongoose'

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Contact name is required'],
      trim: true,
      minlength: [2, 'Contact name must be at least 2 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email is invalid'],
    },
    phone: { type: String, trim: true, default: '' },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: [true, 'Company is required'],
    },
    status: {
      type: String,
      enum: { values: ['lead', 'active', 'inactive'], message: 'Status must be lead, active, or inactive' },
      default: 'lead',
    },
  },
  { timestamps: true }
)

export default mongoose.model('Contact', contactSchema)
