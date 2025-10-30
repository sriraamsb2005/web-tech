const { Schema, model, Types } = require('mongoose')

const assigneeSchema = new Schema(
  {
    memberId: { type: Types.ObjectId },
    memberName: { type: String, required: true, trim: true },
    memberEmail: { type: String, trim: true, lowercase: true },
    memberRole: { type: String, trim: true },
  },
  { _id: false }
)

const taskSchema = new Schema(
  {
    club: { type: Types.ObjectId, ref: 'Club', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    status: {
      type: String,
      enum: ['todo', 'in-progress', 'blocked', 'completed'],
      default: 'todo',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    dueDate: { type: Date },
    createdBy: { type: String, trim: true },
    assignees: { type: [assigneeSchema], default: [] },
  },
  { timestamps: true }
)

taskSchema.index({ club: 1, status: 1 })
taskSchema.index({ club: 1, dueDate: 1 })

module.exports = model('Task', taskSchema)
