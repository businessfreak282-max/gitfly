import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

export async function requireAdmin(request, response, next) {
  const authorization = request.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return response.status(401).json({ message: "Authentication required." });
  }

  try {
    if (!process.env.JWT_SECRET) {
      return response.status(500).json({ message: "Authentication is not configured." });
    }

    const token = authorization.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(payload.sub).select("+passwordHash");

    if (!admin || !admin.active) {
      return response.status(401).json({ message: "Invalid or inactive administrator." });
    }

    request.admin = admin;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return response.status(401).json({ message: "Invalid or expired token." });
    }
    next(error);
  }
}
