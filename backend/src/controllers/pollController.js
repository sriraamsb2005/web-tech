const Poll = require('../models/Poll')
const Club = require('../models/Club')
const asyncHandler = require('../utils/asyncHandler')

const normalizeOptions = (options = []) =>
  options
    .map((option) => String(option || '').trim())
    .filter((option) => option.length > 0)

const normalizeEmail = (email) => (email ? String(email).trim().toLowerCase() : undefined)

exports.createPoll = asyncHandler(async (req, res) => {
  const { title, description, options, isAnonymous, allowMultiple, weightType, closingDate } = req.body || {}
  const { clubId } = req.params

  if (!title) {
    return res.status(400).json({ message: 'Poll title is required' })
  }

  const club = await Club.findById(clubId)
  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  const normalizedOptions = normalizeOptions(options)
  if (normalizedOptions.length < 2) {
    return res.status(400).json({ message: 'Provide at least two poll options' })
  }

  const poll = await Poll.create({
    club: clubId,
    title,
    description,
    options: normalizedOptions.map((label) => ({ label })),
    isAnonymous: Boolean(isAnonymous),
    allowMultiple: Boolean(allowMultiple),
    weightType: weightType === 'weighted' ? 'weighted' : 'equal',
    closingDate: closingDate ? new Date(closingDate) : undefined,
  })

  res.status(201).json(poll)
})

exports.getPollsForClub = asyncHandler(async (req, res) => {
  const { clubId } = req.params
  const polls = await Poll.find({ club: clubId }).sort({ createdAt: -1 })
  res.json(polls)
})

exports.getPollById = asyncHandler(async (req, res) => {
  const poll = await Poll.findById(req.params.pollId)
  if (!poll) {
    return res.status(404).json({ message: 'Poll not found' })
  }
  res.json(poll)
})

exports.recordVote = asyncHandler(async (req, res) => {
  const { pollId } = req.params
  const { memberId, memberName, memberEmail, selections } = req.body || {}

  if (!Array.isArray(selections) || selections.length === 0) {
    return res.status(400).json({ message: 'At least one selection is required' })
  }

  const poll = await Poll.findById(pollId)
  if (!poll) {
    return res.status(404).json({ message: 'Poll not found' })
  }

  if (poll.closingDate && poll.closingDate < new Date()) {
    return res.status(400).json({ message: 'Poll is closed' })
  }

  if (!poll.allowMultiple && selections.length > 1) {
    return res.status(400).json({ message: 'This poll accepts only one choice' })
  }

  const normalizedEmail = normalizeEmail(memberEmail)

  if (!poll.isAnonymous) {
    if (!memberId && !normalizedEmail) {
      return res.status(400).json({ message: 'Member identifier is required to vote' })
    }

    const duplicate = poll.ballots.find((ballot) => {
      if (memberId && ballot.memberId) {
        return ballot.memberId.toString() === memberId
      }
      if (normalizedEmail && ballot.memberEmail) {
        return ballot.memberEmail === normalizedEmail
      }
      return false
    })

    if (duplicate) {
      return res.status(409).json({ message: 'This member has already voted' })
    }
  }

  const normalizedSelections = selections.map((selection) => {
    const optionId = selection.optionId
    const option = poll.options.id(optionId)
    if (!option) {
      throw Object.assign(new Error('Invalid poll option'), { statusCode: 400 })
    }

    const weight = poll.weightType === 'weighted' ? Number(selection.weight || 0) : 1
    if (poll.weightType === 'weighted' && !(weight > 0)) {
      throw Object.assign(new Error('Weighted polls require a positive weight'), { statusCode: 400 })
    }

    return { optionId, weight }
  })

  normalizedSelections.forEach(({ optionId, weight }) => {
    const option = poll.options.id(optionId)
    option.tally += weight
  })

  poll.ballots.push({
    memberId: poll.isAnonymous ? undefined : memberId,
    memberName: poll.isAnonymous ? undefined : memberName,
    memberEmail: poll.isAnonymous ? undefined : normalizedEmail,
    selections: normalizedSelections,
  })

  await poll.save()
  res.status(201).json(poll)
})
