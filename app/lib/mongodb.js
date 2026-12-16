import mongoose from "mongoose";

// MongoDB se cached connection. Next.js dev mode mein module
// baar baar reload hota hai, is liye connection ko global par
// cache karte hain taake har reload par naya connection na khule.
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) return cached.conn;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI env variable nahi mila (.env.local check karo)");
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
