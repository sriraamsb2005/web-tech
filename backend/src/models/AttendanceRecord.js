const { Schema, model } = require('mongoose')

const attendanceRecordSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    clubId: { type: Schema.Types.ObjectId, ref: 'Club', required: true },
    percentage: { type: Number, required: true, min: 0, max: 100 },
    totalSessions: { type: Number, default: 0 },
    presentSessions: { type: Number, default: 0 },
  },
  { timestamps: true }
)

attendanceRecordSchema.index({ studentId: 1, clubId: 1 }, { unique: true })

module.exports = model('AttendanceRecord', attendanceRecordSchema)