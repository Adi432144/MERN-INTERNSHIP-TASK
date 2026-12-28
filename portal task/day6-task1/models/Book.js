import mongoose from 'mongoose'

const CATEGORIES = ['fiction', 'non-fiction', 'science', 'history', 'other']

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [120, 'Title must be 120 characters or fewer'],
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
      minlength: [2, 'Author must be at least 2 characters'],
      maxlength: [80, 'Author must be 80 characters or fewer'],
    },
    isbn: {
      type: String,
      required: [true, 'ISBN is required'],
      unique: true,
      trim: true,
      uppercase: true,
      validate: {
        validator: (value) => /^[0-9X][0-9X\s-]{8,15}$/.test(value || ''),
        message: 'ISBN must be 10-16 characters using digits, X, hyphens or spaces',
      },
      set: (value) => (typeof value === 'string' ? value.replace(/[\s-]/g, '').toUpperCase() : value),
    },
    category: {
      type: String,
      enum: { values: CATEGORIES, message: `Category must be one of: ${CATEGORIES.join(', ')}` },
      default: 'other',
      lowercase: true,
      trim: true,
    },
    copies: {
      type: Number,
      default: 1,
      min: [0, 'Copies must be between 0 and 500'],
      max: [500, 'Copies must be between 0 and 500'],
      validate: {
        validator: Number.isInteger,
        message: 'Copies must be a whole number',
      },
    },
    availableCopies: {
      type: Number,
      default: null,
      min: [0, 'Available copies cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Available copies must be a whole number',
      },
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
)

bookSchema.pre('validate', function () {
  if (this.availableCopies === null || this.availableCopies === undefined) {
    this.availableCopies = this.copies
  }
  if (typeof this.availableCopies === 'number' && typeof this.copies === 'number' && this.availableCopies > this.copies) {
    this.invalidate('availableCopies', 'Available copies cannot exceed total copies')
  }
})

bookSchema.virtual('isAvailable').get(function () {
  return this.availableCopies > 0
})

bookSchema.virtual('availabilityLabel').get(function () {
  if (this.copies === 0) return 'Out of catalogue'
  if (this.availableCopies === 0) return 'All copies on loan'
  return `${this.availableCopies} of ${this.copies} available`
})

export { CATEGORIES }
export default mongoose.model('Book', bookSchema)
