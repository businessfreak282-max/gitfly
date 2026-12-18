import mongoose from "mongoose";

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error("MongoDB connection skipped: MONGO_URI is not configured.");
    return "missing_uri";
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      heartbeatFrequencyMS: 10000,
      retryWrites: true,
    });
    mongoose.connection.on("disconnected", () => {
      console.warn("MongoDB disconnected. Mongoose will attempt automatic reconnection.");
    });
    mongoose.connection.on("reconnected", () => {
      console.log("MongoDB reconnected.");
    });
    mongoose.connection.on("error", (error) => {
      console.error(`MongoDB connection error: ${error?.name || "UnknownConnectionError"}`);
    });
    console.log("MongoDB connected.");
    return "connected";
  } catch (error) {
    console.error(
      `MongoDB connection failed: ${error?.name || "UnknownConnectionError"}`
    );
    return "disconnected";
  }
}

export function getMongoStatus() {
  if (!process.env.MONGO_URI) {
    return "missing_uri";
  }

  const states = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  return states[mongoose.connection.readyState] || "unknown";
}
