import mongoose from "mongoose"

async function connectDB() {
  const uri = process.env.MONGO_URI

  if (!uri) {
    console.error("❌ MONGO_URI is not set in .env — add it and restart.")
    process.exit(1)
  }

  try {
    await mongoose.connect(uri)
    console.log("✅ Connected to MongoDB")
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message)
    process.exit(1)
  }
}

export default connectDB
