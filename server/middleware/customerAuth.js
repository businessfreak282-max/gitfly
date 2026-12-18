import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";

function customerSecret(response) {
  if (!process.env.CUSTOMER_JWT_SECRET) {
    response.status(500).json({ message: "Customer authentication is not configured." });
    return null;
  }
  return process.env.CUSTOMER_JWT_SECRET;
}

export async function requireCustomer(request, response, next) {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    return response.status(401).json({ message: "Customer authentication required." });
  }

  const secret = customerSecret(response);
  if (!secret) return;

  try {
    const payload = jwt.verify(authorization.slice(7), secret, {
      audience: "giftly-customer",
    });
    if (payload.type !== "customer") {
      return response.status(401).json({ message: "Invalid customer token." });
    }
    const customer = await Customer.findById(payload.sub);
    if (!customer || !customer.active) {
      return response.status(401).json({ message: "Invalid or inactive customer." });
    }
    request.customer = customer;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return response.status(401).json({ message: "Invalid or expired customer token." });
    }
    next(error);
  }
}

export async function optionalCustomer(request, response, next) {
  const authorization = request.headers.authorization;
  if (!authorization) return next();
  if (!authorization.startsWith("Bearer ")) {
    return response.status(401).json({ message: "Invalid customer authentication." });
  }

  const secret = customerSecret(response);
  if (!secret) return;

  try {
    const payload = jwt.verify(authorization.slice(7), secret, {
      audience: "giftly-customer",
    });
    if (payload.type !== "customer") {
      return response.status(401).json({ message: "Invalid customer token." });
    }
    const customer = await Customer.findById(payload.sub);
    if (!customer || !customer.active) {
      return response.status(401).json({ message: "Invalid or inactive customer." });
    }
    request.customer = customer;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return response.status(401).json({ message: "Invalid or expired customer token." });
    }
    next(error);
  }
}
