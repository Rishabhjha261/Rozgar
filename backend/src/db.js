import mongoose from 'mongoose'



export async function connectToMongo(mongoUri) {
  if (!mongoUri) throw new Error('MONGODB_URI is required')

  mongoose.set('strictQuery', true)

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 12_000,
  })

  return mongoose.connection
}
