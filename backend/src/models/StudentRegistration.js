const { Schema, model } = require('mongoose')

const studentRegistrationSchema = new Schema(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    clubId: { type: Schema.Types.ObjectId, ref: 'Club', required: true },
    dob: { type: Date, required: true },
    year: { type: String, required: true },
    department: { type: String, required: true },
  },
  { timestamps: true }
)

studentRegistrationSchema.index({ studentId: 1, clubId: 1 }, { unique: true })

module.exports = model('StudentRegistration', studentRegistrationSchema)