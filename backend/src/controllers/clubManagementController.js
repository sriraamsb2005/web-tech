const Club = require('../models/Club')
const asyncHandler = require('../utils/asyncHandler')

exports.addClubMessage = asyncHandler(async (req, res) => {
  const { text } = req.body

  if (!text) {
    return res.status(400).json({ message: 'Message text is required' })
  }

  const club = await Club.findByIdAndUpdate(
    req.params.clubId,
    {
      $push: {
        messages: { text, createdAt: new Date() },
      },
    },
    { new: true }
  )

  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  res.json(club)
})

exports.removeClubMessage = asyncHandler(async (req, res) => {
  const club = await Club.findByIdAndUpdate(
    req.params.clubId,
    {
      $pull: {
        messages: { _id: req.params.messageId },
      },
    },
    { new: true }
  )

  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  res.json(club)
})

exports.removeMember = asyncHandler(async (req, res) => {
  const club = await Club.findByIdAndUpdate(
    req.params.clubId,
    {
      $pull: {
        members: { _id: req.params.memberId },
      },
    },
    { new: true }
  )

  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  res.json(club)
})

exports.updateMemberRole = asyncHandler(async (req, res) => {
  const { role } = req.body

  if (!role) {
    return res.status(400).json({ message: 'Role is required' })
  }

  const club = await Club.findById(req.params.clubId)

  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  const member = club.members.id(req.params.memberId)

  if (!member) {
    return res.status(404).json({ message: 'Member not found' })
  }

  member.role = role
  await club.save()

  res.json(club)
})

exports.updateMemberStatus = asyncHandler(async (req, res) => {
  const { status } = req.body

  if (!status) {
    return res.status(400).json({ message: 'Status is required' })
  }

  const club = await Club.findById(req.params.clubId)

  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  const member = club.members.id(req.params.memberId)

  if (!member) {
    return res.status(404).json({ message: 'Member not found' })
  }

  member.status = status
  await club.save()

  res.json(club)
})