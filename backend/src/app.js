const express = require('express')
const cors = require('cors')
const morgan = require('morgan')

const clubRoutes = require('./routes/clubRoutes')
const eventRoutes = require('./routes/eventRoutes')
const taskRoutes = require('./routes/taskRoutes')
const pollRoutes = require('./routes/pollRoutes')
const authRoutes = require('./routes/authRoutes')
const errorHandler = require('./middleware/errorHandler')

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'))
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api/clubs', clubRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/polls', pollRoutes)
app.use('/api/auth', authRoutes)

app.use(errorHandler)

module.exports = app
