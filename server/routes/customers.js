import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Customer from "../models/Customer.js";
import { requireCustomer } from "../middleware/customerAuth.js";

const router = express.Router();

function publicCustomer(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone || "",
    address: customer.address || "",
  };
}

router.post("/register", async (request, response, next) => {
  try {
    if (!process.env.CUSTOMER_JWT_SECRET) {
      return response.status(500).json({ message: "Customer authentication is not configured." });
    }
    const name = typeof request.body.name === "string" ? request.body.name.trim() : "";
    const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
    const password = typeof request.body.password === "string" ? request.body.password : "";
    if (!name || !email || !password) {
      return response.status(400).json({ message: "Name, email and password are required." });
    }
    if (password.length < 8) {
      return response.status(400).json({ message: "Password must be at least 8 characters." });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const customer = await Customer.create({
      name,
      email,
      passwordHash,
      phone: typeof request.body.phone === "string" ? request.body.phone.trim() : "",
      address: typeof request.body.address === "string" ? request.body.address.trim() : "",
      active: true,
    });
    response.status(201).json({ customer: publicCustomer(customer) });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (request, response, next) => {
  try {
    if (!process.env.CUSTOMER_JWT_SECRET) {
      return response.status(500).json({ message: "Customer authentication is not configured." });
    }
    const email = typeof request.body.email === "string" ? request.body.email.trim().toLowerCase() : "";
    const password = typeof request.body.password === "string" ? request.body.password : "";
    if (!email || !password) {
      return response.status(400).json({ message: "Email and password are required." });
    }
    const customer = await Customer.findOne({ email }).select("+passwordHash");
    if (!customer || !customer.active) {
      return response.status(401).json({ message: "Invalid credentials." });
    }
    const valid = await bcrypt.compare(password, customer.passwordHash);
    if (!valid) return response.status(401).json({ message: "Invalid credentials." });

    const token = jwt.sign(
      { type: "customer" },
      process.env.CUSTOMER_JWT_SECRET,
      {
        subject: customer._id.toString(),
        audience: "giftly-customer",
        expiresIn: "8h",
      }
    );
    response.json({ token, customer: publicCustomer(customer) });
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireCustomer, (request, response) => {
  response.json(publicCustomer(request.customer));
});

router.patch("/me", requireCustomer, async (request, response, next) => {
  try {
    if (request.body.name !== undefined) {
      const name = typeof request.body.name === "string" ? request.body.name.trim() : "";
      if (!name) return response.status(400).json({ message: "Name cannot be empty." });
      request.customer.name = name;
    }
    if (request.body.phone !== undefined) {
      request.customer.phone = typeof request.body.phone === "string" ? request.body.phone.trim() : "";
    }
    if (request.body.address !== undefined) {
      request.customer.address = typeof request.body.address === "string" ? request.body.address.trim() : "";
    }
    await request.customer.save();
    response.json(publicCustomer(request.customer));
  } catch (error) {
    next(error);
  }
});

router.post("/logout", requireCustomer, (_request, response) => {
  response.json({ message: "Customer logout successful. Remove the token from the client." });
});

export default router;
