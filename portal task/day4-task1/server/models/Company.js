import mongoose from 'mongoose'

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      minlength: [2, 'Company name must be at least 2 characters'],
    },
    industry: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
)

export default mongoose.model('Company', companySchema)
