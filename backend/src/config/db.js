const mongoose = require('mongoose')

const connectDB = async (mongoUri) => {
  try {
    if (!mongoUri) {
      throw new Error('Missing MongoDB connection string')
    }

    mongoose.set('strictQuery', false)
    await mongoose.connect(mongoUri)
    console.log('MongoDB connected')
  } catch (error) {
    console.error('MongoDB connection failed', error)
    process.exit(1)
  }
}

module.exports = connectDB
