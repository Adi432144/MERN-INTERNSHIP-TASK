import mongoose from 'mongoose'

const MEMBERSHIP_TYPES = ['basic', 'student', 'premium']

const memberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Member name is required'],
      trim: true,
      minlength: [2, 'Member name must be at least 2 characters'],
      maxlength: [80, 'Member name must be 80 characters or fewer'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email is invalid'],
    },
    membershipType: {
      type: String,
      enum: { values: MEMBERSHIP_TYPES, message: `Membership type must be one of: ${MEMBERSHIP_TYPES.join(', ')}` },
      default: 'basic',
      lowercase: true,
    },
    active: { type: Boolean, default: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
)

memberSchema.virtual('initials').get(function () {
  return (this.name || '')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
})

memberSchema.virtual('membershipLabel').get(function () {
  const label = (this.membershipType || 'basic').replace(/^\w/, (char) => char.toUpperCase())
  return this.active ? `${label} member` : `${label} member (inactive)`
})

export { MEMBERSHIP_TYPES }
export default mongoose.model('Member', memberSchema)
