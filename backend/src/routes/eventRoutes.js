const express = require('express')
const {
  getEventById,
  updateEvent,
  recordAttendance,
  getAttendance,
} = require('../controllers/eventController')

const router = express.Router()

router.route('/:eventId').get(getEventById).patch(updateEvent)
router.route('/:eventId/attendance').get(getAttendance).post(recordAttendance)

module.exports = router
