import dotenv from "dotenv";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { dirname, join } from "node:path";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { connectDB, getMongoStatus } from "./config/db.js";
import productRoutes from "./routes/products.js";
import categoryRoutes from "./routes/categories.js";
import adminRoutes from "./routes/admin.js";
import orderRoutes from "./routes/orders.js";
import notificationRoutes from "./routes/notifications.js";
import customerRoutes from "./routes/customers.js";

const serverDirectory = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(serverDirectory, ".env") });

const app = express();
const port = process.env.PORT || 5000;

const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS ||
    "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many authentication requests. Please try again later." },
});

app.use(express.json());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin is not allowed by CORS."));
    },
  })
);

app.use("/api/admin/login", authLimiter);
app.use("/api/customers/login", authLimiter);
app.use("/api/customers/register", authLimiter);

app.get("/api/health", (_request, response) => {
  response.status(200).json({
    server: "running",
    mongodb: getMongoStatus(),
  });
});

app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/notifications", notificationRoutes);

app.use((request, response) => {
  response.status(404).json({ message: "Route not found." });
});

app.use((error, _request, response, _next) => {
  if (error.type === "entity.parse.failed") {
    return response.status(400).json({ message: "Invalid JSON request body." });
  }

  if (error.name === "ValidationError") {
    return response.status(400).json({
      message: "Validation failed.",
      errors: Object.values(error.errors).map((item) => item.message),
    });
  }

  if (error.name === "CastError") {
    return response.status(400).json({ message: "Invalid resource identifier." });
  }

  if (error.code === 11000) {
    return response.status(409).json({ message: "A duplicate record already exists." });
  }

  if (error.message === "Origin is not allowed by CORS.") {
    return response.status(403).json({ message: error.message });
  }

  console.error(error);
  response.status(error.status || 500).json({
    message: "An unexpected server error occurred.",
  });
});

async function startServer() {
  await connectDB();

  app.listen(port, () => {
    console.log(`Giftly API server listening on port ${port}.`);
  });
}

export { app, startServer };

const isDirectRun =
  process.argv[1] &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  startServer();
}
