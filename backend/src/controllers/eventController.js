const Event = require('../models/Event')
const Club = require('../models/Club')
const asyncHandler = require('../utils/asyncHandler')

const normalizeEmail = (value) => (value ? String(value).trim().toLowerCase() : undefined)

exports.createEvent = asyncHandler(async (req, res) => {
  const { title, description, startTime, endTime, location, createdBy } = req.body || {}
  const { clubId } = req.params

  if (!title || !startTime) {
    return res.status(400).json({ message: 'Event title and start time are required' })
  }

  const club = await Club.findById(clubId)
  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  const event = await Event.create({
    club: clubId,
    title,
    description,
    startTime,
    endTime,
    location,
    createdBy,
  })

  res.status(201).json(event)
})

exports.getEventsForClub = asyncHandler(async (req, res) => {
  const { clubId } = req.params
  const events = await Event.find({ club: clubId }).sort({ startTime: -1 })
  res.json(events)
})

exports.getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.eventId).populate('club', 'name')
  if (!event) {
    return res.status(404).json({ message: 'Event not found' })
  }
  res.json(event)
})

exports.updateEvent = asyncHandler(async (req, res) => {
  const updates = req.body || {}
  const event = await Event.findByIdAndUpdate(req.params.eventId, updates, {
    new: true,
    runValidators: true,
  })

  if (!event) {
    return res.status(404).json({ message: 'Event not found' })
  }

  res.json(event)
})

exports.recordAttendance = asyncHandler(async (req, res) => {
  const { eventId } = req.params
  const { memberId, memberName, memberEmail, status } = req.body || {}

  if (!memberId && !memberEmail) {
    return res
      .status(400)
      .json({ message: 'Member identifier (memberId or memberEmail) is required' })
  }

  const event = await Event.findById(eventId)
  if (!event) {
    return res.status(404).json({ message: 'Event not found' })
  }

  const normalizedEmail = normalizeEmail(memberEmail)

  const existing = event.attendance.find((entry) => {
    if (memberId && entry.memberId) {
      return entry.memberId.toString() === memberId
    }
    if (normalizedEmail && entry.memberEmail) {
      return entry.memberEmail === normalizedEmail
    }
    return false
  })

  if (existing) {
    existing.status = status || existing.status
    existing.recordedAt = new Date()
    if (memberName) {
      existing.memberName = memberName
    }
  } else {
    event.attendance.push({
      memberId,
      memberName,
      memberEmail: normalizedEmail,
      status: status || 'present',
    })
  }

  await event.save()
  res.status(existing ? 200 : 201).json(event.attendance)
})

exports.getAttendance = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.eventId)
  if (!event) {
    return res.status(404).json({ message: 'Event not found' })
  }

  res.json(event.attendance)
})
