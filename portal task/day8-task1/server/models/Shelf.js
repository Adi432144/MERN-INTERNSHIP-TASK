import mongoose from 'mongoose'

const shelfSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Shelf name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Shelf name must be at least 2 characters'],
      maxlength: [60, 'Shelf name must be 60 characters or fewer'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [80, 'Location must be 80 characters or fewer'],
      default: '',
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
)

shelfSchema.virtual('bookCount', {
  ref: 'Book',
  localField: '_id',
  foreignField: 'shelf',
  count: true,
})

export default mongoose.model('Shelf', shelfSchema)
