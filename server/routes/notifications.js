import express from "express";
import Notification from "../models/Notification.js";
import { requireCustomer } from "../middleware/customerAuth.js";

const router = express.Router();

router.get("/", requireCustomer, async (request, response, next) => {
  try {
    const notifications = await Notification.find({ customer: request.customer._id })
      .sort({ createdAt: -1 })
      .limit(50);
    response.json(notifications);
  } catch (error) {
    next(error);
  }
});

router.get("/unread-count", requireCustomer, async (request, response, next) => {
  try {
    const count = await Notification.countDocuments({
      customer: request.customer._id,
      read: false,
    });
    response.json({ count });
  } catch (error) {
    next(error);
  }
});

router.patch("/:id/read", requireCustomer, async (request, response, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: request.params.id, customer: request.customer._id },
      { read: true },
      { returnDocument: "after" }
    );
    if (!notification) {
      return response.status(404).json({ message: "Notification not found." });
    }
    response.json(notification);
  } catch (error) {
    next(error);
  }
});

router.patch("/read-all", requireCustomer, async (request, response, next) => {
  try {
    await Notification.updateMany(
      { customer: request.customer._id, read: false },
      { read: true }
    );
    response.json({ message: "Notifications marked as read." });
  } catch (error) {
    next(error);
  }
});

export default router;
