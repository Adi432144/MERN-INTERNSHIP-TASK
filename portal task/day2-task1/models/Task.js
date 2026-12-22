import mongoose from 'mongoose'

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title must be at most 100 characters'],
    },
    description: { type: String, trim: true, maxlength: [500, 'Description must be at most 500 characters'], default: '' },
    status: { type: String, enum: { values: ['todo', 'in-progress', 'done'], message: 'Status must be todo, in-progress, or done' }, default: 'todo' },
    dueDate: { type: Date, default: null },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'Owner is required'] },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
)

taskSchema.virtual('isDone').get(function () {
  return this.status === 'done'
})

taskSchema.virtual('isOverdue').get(function () {
  return Boolean(this.dueDate && this.status !== 'done' && this.dueDate < new Date())
})

export default mongoose.model('Task', taskSchema)
