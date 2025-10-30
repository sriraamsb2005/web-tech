const Club = require('../models/Club')
const asyncHandler = require('../utils/asyncHandler')

const buildFilters = (query) => {
  const filters = {}
  if (query.category) {
    filters.category = query.category
  }
  if (query.search) {
    filters.name = { $regex: query.search, $options: 'i' }
  }
  return filters
}

exports.createClub = asyncHandler(async (req, res) => {
  const payload = req.body || {}

  if (!payload.name) {
    return res.status(400).json({ message: 'Club name is required' })
  }

  const club = await Club.create(payload)
  res.status(201).json(club)
})

exports.getClubs = asyncHandler(async (req, res) => {
  const filters = buildFilters(req.query)
  const clubs = await Club.find(filters).sort({ createdAt: -1 })
  res.json(clubs)
})

exports.getClubById = asyncHandler(async (req, res) => {
  const club = await Club.findById(req.params.clubId)
  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }
  res.json(club)
})

exports.updateClub = asyncHandler(async (req, res) => {
  const updates = req.body || {}
  const allowedUpdates = [
    'name',
    'description',
    'category',
    'meetingDay',
    'meetingTime',
    'meetingLocation',
  ]

  // Filter out any fields that aren't in allowedUpdates
  const filteredUpdates = Object.keys(updates).reduce((acc, key) => {
    if (allowedUpdates.includes(key)) {
      acc[key] = updates[key]
    }
    return acc
  }, {})

  const club = await Club.findByIdAndUpdate(req.params.clubId, filteredUpdates, {
    new: true,
    runValidators: true,
  })

  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  res.json(club)
})

exports.addMember = asyncHandler(async (req, res) => {
  const { name, email, role, status } = req.body || {}
  if (!name || !email) {
    return res.status(400).json({ message: 'Member name and email are required' })
  }

  const club = await Club.findById(req.params.clubId)
  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  const duplicate = club.members.find(
    (member) => member.email.toLowerCase() === String(email).toLowerCase()
  )
  if (duplicate) {
    return res.status(409).json({ message: 'Member with this email already exists in the club' })
  }

  club.members.push({ name, email, role, status })
  await club.save()

  res.status(201).json(club.members[club.members.length - 1])
})

exports.removeMember = asyncHandler(async (req, res) => {
  const club = await Club.findById(req.params.clubId)
  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  const member = club.members.id(req.params.memberId)
  if (!member) {
    return res.status(404).json({ message: 'Member not found in club' })
  }

  member.deleteOne()
  await club.save()

  res.json({ message: 'Member removed' })
})

exports.joinClub = asyncHandler(async (req, res) => {
  if (!req.user || !req.user._id || !req.user.name || !req.user.email) {
    return res.status(401).json({ message: 'Authentication required' })
  }

  const club = await Club.findById(req.params.clubId)
  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  // Check if user is already a member
  const existingMember = club.members.find(member => member._id.toString() === req.user._id.toString())
  if (existingMember) {
    return res.status(400).json({ message: 'Already a member of this club' })
  }

  const member = {
    _id: req.user._id.toString(),
    name: req.user.name,
    email: req.user.email,
    role: 'member',
    status: 'active',
    joinedAt: new Date().toISOString()
  }

  club.members.push(member)
  await club.save()

  res.status(201).json(member)
})
