const express = require('express')
const { getPollById, recordVote } = require('../controllers/pollController')

const router = express.Router()

router.route('/:pollId').get(getPollById)
router.route('/:pollId/votes').post(recordVote)

module.exports = router
