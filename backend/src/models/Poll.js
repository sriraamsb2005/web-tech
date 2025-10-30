const { Schema, model, Types } = require('mongoose')

const pollOptionSchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    tally: { type: Number, default: 0 },
  },
  { timestamps: false }
)

const pollSelectionSchema = new Schema(
  {
    optionId: { type: Types.ObjectId, required: true },
    weight: { type: Number, default: 1, min: 0 },
  },
  { _id: false }
)

const pollBallotSchema = new Schema(
  {
    memberId: { type: Types.ObjectId },
    memberName: { type: String, trim: true },
    memberEmail: { type: String, trim: true, lowercase: true },
    selections: { type: [pollSelectionSchema], required: true },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
)

const pollSchema = new Schema(
  {
    club: { type: Types.ObjectId, ref: 'Club', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    options: {
      type: [pollOptionSchema],
      validate: [(value) => value.length >= 2, 'Poll must have at least two options'],
      required: true,
    },
    isAnonymous: { type: Boolean, default: false },
    allowMultiple: { type: Boolean, default: false },
    weightType: {
      type: String,
      enum: ['equal', 'weighted'],
      default: 'equal',
    },
    closingDate: { type: Date },
    ballots: { type: [pollBallotSchema], default: [] },
  },
  { timestamps: true }
)

pollSchema.index({ club: 1, createdAt: -1 })

module.exports = model('Poll', pollSchema)
