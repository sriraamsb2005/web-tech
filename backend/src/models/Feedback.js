const { Schema, model } = require('mongoose')

const feedbackSchema = new Schema(
  {
    clubId: { type: Schema.Types.ObjectId, ref: 'Club', required: true },
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    category: {
      type: String,
      enum: ['attendance', 'timing', 'other'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'responded'],
      default: 'pending',
    },
    response: String,
    respondedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    respondedAt: Date,
  },
  { timestamps: true }
)

feedbackSchema.index({ clubId: 1, createdAt: -1 })
feedbackSchema.index({ studentId: 1, createdAt: -1 })

module.exports = model('Feedback', feedbackSchema)