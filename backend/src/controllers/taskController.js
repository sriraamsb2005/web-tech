const Task = require('../models/Task')
const Club = require('../models/Club')
const asyncHandler = require('../utils/asyncHandler')

const mapAssignees = (club, ids = []) => {
  const index = new Map(club.members.map((member) => [member._id.toString(), member]))
  return ids
    .map((id) => index.get(id))
    .filter(Boolean)
    .map((member) => ({
      memberId: member._id,
      memberName: member.name,
      memberEmail: member.email,
      memberRole: member.role,
    }))
}

const parseDate = (value) => {
  if (!value) return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

exports.createTask = asyncHandler(async (req, res) => {
  const { title, description, dueDate, assigneeIds = [], status, priority, createdBy } = req.body || {}
  const { clubId } = req.params

  if (!title) {
    return res.status(400).json({ message: 'Task title is required' })
  }

  const club = await Club.findById(clubId)
  if (!club) {
    return res.status(404).json({ message: 'Club not found' })
  }

  const assignees = mapAssignees(club, assigneeIds)

  const task = await Task.create({
    club: clubId,
    title,
    description,
    dueDate: parseDate(dueDate),
    assignees,
    status,
    priority,
    createdBy,
  })

  res.status(201).json(task)
})

exports.getTasksForClub = asyncHandler(async (req, res) => {
  const { clubId } = req.params
  const tasks = await Task.find({ club: clubId }).sort({ dueDate: 1, createdAt: -1 })
  res.json(tasks)
})

exports.updateTask = asyncHandler(async (req, res) => {
  const { taskId } = req.params
  const updates = req.body || {}

  const task = await Task.findById(taskId)
  if (!task) {
    return res.status(404).json({ message: 'Task not found' })
  }

  if (updates.title !== undefined) {
    task.title = updates.title
  }
  if (updates.description !== undefined) {
    task.description = updates.description
  }
  if (updates.status !== undefined) {
    task.status = updates.status
  }
  if (updates.priority !== undefined) {
    task.priority = updates.priority
  }
  if (updates.dueDate !== undefined) {
    task.dueDate = parseDate(updates.dueDate)
  }
  if (updates.createdBy !== undefined) {
    task.createdBy = updates.createdBy
  }

  if (Array.isArray(updates.assigneeIds)) {
    const club = await Club.findById(task.club)
    if (!club) {
      return res.status(404).json({ message: 'Club not found for this task' })
    }
    task.assignees = mapAssignees(club, updates.assigneeIds)
  }

  await task.save()
  res.json(task)
})
