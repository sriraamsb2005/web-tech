const { Schema, model } = require('mongoose')

const clubMessageSchema = new Schema(
  {
    clubId: { type: Schema.Types.ObjectId, ref: 'Club', required: true },
    text: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
)

clubMessageSchema.index({ clubId: 1, createdAt: -1 })

module.exports = model('ClubMessage', clubMessageSchema)