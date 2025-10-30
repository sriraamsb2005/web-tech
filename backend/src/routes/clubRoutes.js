const express = require('express')
const {
  createClub,
  getClubs,
  getClubById,
  updateClub,
  addMember,
  removeMember,
  joinClub,
} = require('../controllers/clubController')

const {
  addClubMessage,
  removeClubMessage,
  updateMemberRole,
  updateMemberStatus,
} = require('../controllers/clubManagementController')
const { createEvent, getEventsForClub } = require('../controllers/eventController')
const { createTask, getTasksForClub } = require('../controllers/taskController')
const { createPoll, getPollsForClub } = require('../controllers/pollController')

const authMiddleware = require('../middleware/authMiddleware')
const router = express.Router()

// Public routes
router.get('/', getClubs)
router.get('/:clubId', getClubById)

// Protected routes
router.use(authMiddleware)

router.post('/', createClub)
router.patch('/:clubId', updateClub)
router.post('/:clubId/members', addMember)
router.delete('/:clubId/members/:memberId', removeMember)
router.post('/:clubId/events', createEvent)
router.get('/:clubId/events', getEventsForClub)
router.post('/:clubId/tasks', createTask)
router.get('/:clubId/tasks', getTasksForClub)
router.post('/:clubId/polls', createPoll)
router.get('/:clubId/polls', getPollsForClub)
router.post('/:clubId/join', joinClub)

// Club management routes
router.post('/:clubId/messages', addClubMessage)
router.delete('/:clubId/messages/:messageId', removeClubMessage)
router.patch('/:clubId/members/:memberId/role', updateMemberRole)
router.patch('/:clubId/members/:memberId/status', updateMemberStatus)

module.exports = router
