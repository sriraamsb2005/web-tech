const { Schema, model, Types } = require('mongoose')

const attendanceSchema = new Schema(
  {
    memberId: { type: Types.ObjectId },
    memberName: { type: String, trim: true },
    memberEmail: { type: String, lowercase: true, trim: true },
    status: { type: String, enum: ['present', 'excused', 'absent'], default: 'present' },
    recordedAt: { type: Date, default: Date.now },
  },
  { _id: true }
)

const eventSchema = new Schema(
  {
    club: { type: Types.ObjectId, ref: 'Club', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date },
    location: { type: String, trim: true },
    createdBy: { type: String, trim: true },
    attendance: { type: [attendanceSchema], default: [] },
  },
  { timestamps: true }
)

module.exports = model('Event', eventSchema)
