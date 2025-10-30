const { Schema, model } = require('mongoose')

const messageSchema = new Schema(
  {
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
)

const memberSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    role: {
      type: String,
      enum: ['president', 'vice-president', 'secretary', 'treasurer', 'member', 'advisor'],
      default: 'member',
    },
    status: { type: String, enum: ['active', 'pending', 'alumni'], default: 'active' },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: true }
)

const clubSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true },
    category: { type: String, trim: true },
    meetingDay: { type: String, trim: true },
    meetingTime: { type: String, trim: true },
    meetingLocation: { type: String, trim: true },
    createdBy: { type: String, trim: true },
    members: { type: [memberSchema], default: [] },
    messages: { type: [messageSchema], default: [] },
  },
  { timestamps: true }
)

clubSchema.index({ name: 1 })

module.exports = model('Club', clubSchema)
