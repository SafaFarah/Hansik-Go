import mongoose from "mongoose";

/**
 * Connects the application to MongoDB.
 * Exits the process if the connection fails.
 */

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

export default connectDB;