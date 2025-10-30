const bcrypt = require('bcryptjs')
const User = require('../models/User')
const asyncHandler = require('../utils/asyncHandler')
const generateToken = require('../utils/generateToken')

const normalizeEmail = (email) => (email ? String(email).trim().toLowerCase() : '')

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body || {}

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' })
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' })
  }

  const normalizedEmail = normalizeEmail(email)

  const existing = await User.findOne({ email: normalizedEmail })
  if (existing) {
    return res.status(409).json({ message: 'Email already in use' })
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: role || 'student',
  })

  const token = generateToken(user._id)
  const userSafe = user.toObject()
  delete userSafe.password

  res.status(201).json({ token, user: userSafe })
})

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {}

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  const normalizedEmail = normalizeEmail(email)
  const user = await User.findOne({ email: normalizedEmail }).select('+password')

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' })
  }

  const passwordMatch = await bcrypt.compare(password, user.password)
  if (!passwordMatch) {
    return res.status(401).json({ message: 'Invalid credentials' })
  }

  const token = generateToken(user._id)
  const userSafe = user.toObject()
  delete userSafe.password

  res.json({ token, user: userSafe })
})

exports.getProfile = asyncHandler(async (req, res) => {
  res.json({ user: req.user })
})
