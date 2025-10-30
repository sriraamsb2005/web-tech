const express = require('express')
const { updateTask } = require('../controllers/taskController')

const router = express.Router()

router.route('/:taskId').patch(updateTask)

module.exports = router
