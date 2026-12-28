import mongoose from 'mongoose'

const LOAN_DAYS = Number(process.env.LOAN_DAYS) || 14
const FINE_PER_DAY = Number(process.env.FINE_PER_DAY) || 0.5
const DAY_MS = 24 * 60 * 60 * 1000

const defaultDueDate = () => new Date(Date.now() + LOAN_DAYS * DAY_MS)

const loanSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: [true, 'Book is required'],
    },
    member: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Member',
      required: [true, 'Member is required'],
    },
    borrowedAt: { type: Date, default: Date.now },
    dueDate: {
      type: Date,
      default: defaultDueDate,
      validate: {
        validator(value) {
          return !value || !this.borrowedAt || value > this.borrowedAt
        },
        message: 'Due date must be after the borrow date',
      },
    },
    returnedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
)

loanSchema.virtual('isReturned').get(function () {
  return Boolean(this.returnedAt)
})

loanSchema.virtual('overdueDays').get(function () {
  if (this.returnedAt || !this.dueDate) return 0
  const diff = Date.now() - new Date(this.dueDate).getTime()
  return diff > 0 ? Math.ceil(diff / DAY_MS) : 0
})

loanSchema.virtual('isOverdue').get(function () {
  return !this.returnedAt && Boolean(this.dueDate) && new Date(this.dueDate).getTime() < Date.now()
})

loanSchema.virtual('daysUntilDue').get(function () {
  if (!this.dueDate) return 0
  const end = this.returnedAt ? new Date(this.returnedAt).getTime() : Date.now()
  return Math.ceil((new Date(this.dueDate).getTime() - end) / DAY_MS)
})

loanSchema.virtual('fine').get(function () {
  const days = this.overdueDays
  if (!days) return 0
  return Math.round(days * FINE_PER_DAY * 100) / 100
})

loanSchema.virtual('status').get(function () {
  if (this.returnedAt) return 'returned'
  return this.isOverdue ? 'overdue' : 'active'
})

export { LOAN_DAYS, FINE_PER_DAY }
export default mongoose.model('Loan', loanSchema)
