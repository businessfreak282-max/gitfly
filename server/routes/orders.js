import express from "express";
import { requireAdmin } from "../middleware/auth.js";
import { optionalCustomer, requireCustomer } from "../middleware/customerAuth.js";
import {
  createOrder,
  getCustomerOrder,
  getCustomerOrders,
  getAdminOrder,
  getAdminOrders,
  updateOrderStatus,
  updatePaymentStatus,
  downloadCustomerInvoice,
  downloadAdminInvoice,
} from "../controllers/orderController.js";

const router = express.Router();

router.post("/", optionalCustomer, createOrder);
router.get("/my", requireCustomer, getCustomerOrders);
router.get("/my/:id", requireCustomer, getCustomerOrder);
router.get("/my/:id/invoice", requireCustomer, downloadCustomerInvoice);
router.get("/admin", requireAdmin, getAdminOrders);
router.get("/admin/:id", requireAdmin, getAdminOrder);
router.get("/admin/:id/invoice", requireAdmin, downloadAdminInvoice);
router.patch("/admin/:id/status", requireAdmin, updateOrderStatus);
router.patch("/admin/:id/payment", requireAdmin, updatePaymentStatus);

export default router;
