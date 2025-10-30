const jwt = require('jsonwebtoken')

const generateToken = (userId, expiresIn) => {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not configured')
  }

  return jwt.sign({ userId }, secret, {
    expiresIn: expiresIn || process.env.TOKEN_EXPIRES_IN || '7d',
  })
}

module.exports = generateToken
