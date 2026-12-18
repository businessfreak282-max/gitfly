import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import { requireAdmin } from "../middleware/auth.js";

const router = express.Router();

router.post("/login", async (request, response, next) => {
  try {
    if (!process.env.JWT_SECRET) {
      return response.status(500).json({ message: "Authentication is not configured." });
    }

    const { email, password } = request.body;
    if (!email || !password) {
      return response.status(400).json({ message: "Email and password are required." });
    }

    const admin = await Admin.findOne({ email: email.trim().toLowerCase() }).select(
      "+passwordHash"
    );

    if (!admin || !admin.active) {
      return response.status(401).json({ message: "Invalid credentials." });
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return response.status(401).json({ message: "Invalid credentials." });
    }

    const token = jwt.sign(
      { role: admin.role },
      process.env.JWT_SECRET,
      { subject: admin._id.toString(), expiresIn: "8h" }
    );

    response.json({
      token,
      admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireAdmin, (request, response) => {
  response.json({
    id: request.admin._id,
    name: request.admin.name,
    email: request.admin.email,
    role: request.admin.role,
  });
});

router.post("/logout", requireAdmin, (_request, response) => {
  response.json({
    message: "Logout successful. Remove the token from the client.",
  });
});

export default router;
