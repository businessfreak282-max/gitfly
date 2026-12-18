import mongoose from "mongoose";
import PDFDocument from "pdfkit";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Notification from "../models/Notification.js";

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function orderNumber() {
  const date = new Date();
  const stamp = `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, "0")}${String(date.getUTCDate()).padStart(2, "0")}`;
  const random = Math.floor(100000 + Math.random() * 900000);
  return `GFT-${stamp}-${random}`;
}

export async function createOrder(request, response, next) {
  let session;
  try {
    const body = request.body || {};
    const idempotencyKey = clean(request.headers["x-idempotency-key"] || body.idempotencyKey).slice(0, 100);
    if (idempotencyKey) {
      const existing = await Order.findOne(
        request.customer
          ? { idempotencyKey, customerAccount: request.customer._id }
          : { idempotencyKey, customerAccount: null }
      );
      if (existing) {
        return response.status(200).json({
          message: "Existing order returned.",
          order: {
            id: existing._id,
            orderNumber: existing.orderNumber,
            grandTotal: existing.grandTotal,
            paymentMethod: existing.paymentMethod,
            orderStatus: existing.orderStatus,
          },
        });
      }
    }
    const name = clean(body.customerName);
    const phone = clean(body.phone);
    const address = clean(body.address);
    const items = Array.isArray(body.items) ? body.items : [];
    const errors = [];

    if (!name) errors.push("Customer name is required.");
    if (!phone) errors.push("Phone number is required.");
    if (!address) errors.push("Delivery address is required.");
    if (!items.length) errors.push("At least one product is required.");
    if (body.paymentMethod && body.paymentMethod !== "COD") errors.push("Payment method must be COD.");

    const quantities = new Map();
    for (const item of items) {
      if (!item || !mongoose.isValidObjectId(item.productId)) {
        errors.push("A valid product ID is required.");
        continue;
      }
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) {
        errors.push("Quantities must be positive integers.");
        continue;
      }
      quantities.set(item.productId, (quantities.get(item.productId) || 0) + quantity);
    }
    if (errors.length) return response.status(400).json({ message: "Validation failed.", errors });

    session = await mongoose.startSession();
    let created;
    await session.withTransaction(async () => {
      const snapshots = [];
      for (const [productId, quantity] of quantities) {
        const product = await Product.findOneAndUpdate(
          { _id: productId, active: true, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } },
          { returnDocument: "after", session }
        );
        if (!product) {
          const existing = await Product.findById(productId).session(session);
          if (!existing) throw Object.assign(new Error("One or more products were not found."), { status: 400 });
          if (!existing.active) throw Object.assign(new Error("One or more products are unavailable."), { status: 400 });
          throw Object.assign(new Error("Insufficient stock for one or more products."), { status: 400 });
        }
        snapshots.push({
          product: product._id,
          nameSnapshot: product.name,
          unitPriceSnapshot: product.price,
          quantity,
          lineTotal: product.price * quantity,
        });
      }

      const subtotal = snapshots.reduce((sum, item) => sum + item.lineTotal, 0);
      const deliveryFee = 0;
      const discount = 0;
      const grandTotal = subtotal - discount + deliveryFee;
      const newOrderNumber = orderNumber();
      created = await Order.create([{
        ...(idempotencyKey ? { idempotencyKey } : {}),
        ...(request.customer ? { customerAccount: request.customer._id } : {}),
        orderNumber: newOrderNumber,
        invoiceNumber: `INV-${newOrderNumber}`,
        customer: { name, phone, address },
        items: snapshots,
        subtotal,
        discount,
        deliveryFee,
        grandTotal,
        paymentMethod: "COD",
        paymentStatus: "Unpaid",
        orderStatus: "Pending",
        statusHistory: [{ status: "Pending", changedAt: new Date() }],
      }], { session });
      created = created[0];
    });

    response.status(201).json({
      message: "Order placed successfully.",
      order: {
        id: created._id,
        orderNumber: created.orderNumber,
        grandTotal: created.grandTotal,
        paymentMethod: created.paymentMethod,
        orderStatus: created.orderStatus,
      },
    });
  } catch (error) {
    if (error.status) return response.status(error.status).json({ message: error.message });
    next(error);
  } finally {
    if (session) await session.endSession();
  }
}

export async function getCustomerOrders(request, response, next) {
  try {
    const orders = await Order.find({ customerAccount: request.customer._id }).sort({ createdAt: -1 });
    response.json(orders);
  } catch (error) {
    next(error);
  }
}

export async function getCustomerOrder(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ message: "Invalid order ID." });
    const order = await Order.findOne({
      _id: request.params.id,
      customerAccount: request.customer._id,
    });
    if (!order) return response.status(404).json({ message: "Order not found." });
    response.json(order);
  } catch (error) {
    next(error);
  }
}

export async function getAdminOrders(_request, response, next) {
  try {
    const orders = await Order.find().populate("items.product", "name").sort({ createdAt: -1 });
    response.json(orders);
  } catch (error) {
    next(error);
  }
}

export async function getAdminOrder(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ message: "Invalid order ID." });
    const order = await Order.findById(request.params.id).populate("items.product", "name");
    if (!order) return response.status(404).json({ message: "Order not found." });
    response.json(order);
  } catch (error) {
    next(error);
  }
}

const transitions = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Processing", "Cancelled"],
  Processing: ["Shipped / Out for Delivery", "Cancelled"],
  "Shipped / Out for Delivery": ["Delivered", "Cancelled"],
  Delivered: [],
  Cancelled: [],
};

export async function updateOrderStatus(request, response, next) {
  const session = await mongoose.startSession();
  try {
    if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ message: "Invalid order ID." });
    const status = clean(request.body?.status);
    const allowedStatuses = ["Pending", "Confirmed", "Processing", "Shipped / Out for Delivery", "Delivered", "Cancelled"];
    if (!allowedStatuses.includes(status)) return response.status(400).json({ message: "Invalid order status." });

    let updated;
    await session.withTransaction(async () => {
      const order = await Order.findById(request.params.id).session(session);
      if (!order) throw Object.assign(new Error("Order not found."), { status: 404 });
      if (order.orderStatus === status) throw Object.assign(new Error("Order already has that status."), { status: 400 });
      if (!transitions[order.orderStatus]?.includes(status)) {
        throw Object.assign(new Error("Invalid order status transition."), { status: 400 });
      }

      if (status === "Cancelled" && !order.stockRestored) {
        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );
        }
        order.stockRestored = true;
      }
      order.orderStatus = status;
      order.statusHistory.push({ status, changedAt: new Date() });
      await order.save({ session });
      if (order.customerAccount) {
        const existingNotification = await Notification.findOne({
          customer: order.customerAccount,
          order: order._id,
          status,
        }).session(session);
        if (!existingNotification) {
          await Notification.create([{
            customer: order.customerAccount,
            order: order._id,
            orderNumber: order.orderNumber,
            status,
            message: `Order ${order.orderNumber} status changed to ${status}.`,
          }], { session });
        }
      }
      updated = order;
    });
    response.json(updated);
  } catch (error) {
    if (error.status) return response.status(error.status).json({ message: error.message });
    next(error);
  } finally {
    await session.endSession();
  }
}

export async function updatePaymentStatus(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) return response.status(400).json({ message: "Invalid order ID." });
    const status = clean(request.body?.paymentStatus);
    if (!["Unpaid", "Paid"].includes(status)) return response.status(400).json({ message: "Invalid payment status." });
    const order = await Order.findByIdAndUpdate(
      request.params.id,
      { paymentStatus: status },
      { returnDocument: "after", runValidators: true }
    );
    if (!order) return response.status(404).json({ message: "Order not found." });
    response.json(order);
  } catch (error) {
    next(error);
  }
}

function getInvoiceNumber(order) {
  return order.invoiceNumber || `INV-${order.orderNumber}`;
}

function sendInvoice(order, response) {
  const invoiceNumber = getInvoiceNumber(order);
  response.setHeader("Content-Type", "application/pdf");
  response.setHeader(
    "Content-Disposition",
    `attachment; filename="${invoiceNumber}.pdf"`
  );

  const doc = new PDFDocument({ margin: 50 });
  doc.pipe(response);
  doc.fontSize(22).fillColor("#d46a85").text("Giftly", { align: "left" });
  doc.moveDown(0.3);
  doc.fontSize(16).fillColor("#333333").text("Invoice");
  doc.moveDown();
  doc.fontSize(10)
    .text(`Invoice number: ${invoiceNumber}`)
    .text(`Order number: ${order.orderNumber}`)
    .text(`Invoice date: ${new Date(order.createdAt).toLocaleString()}`)
    .text(`Payment method: Cash on Delivery`)
    .text(`Payment status: ${order.paymentStatus}`);

  doc.moveDown();
  doc.fontSize(12).text("Customer");
  doc.fontSize(10)
    .text(order.customer.name)
    .text(order.customer.phone)
    .text(order.customer.address);

  doc.moveDown();
  doc.fontSize(12).text("Items");
  doc.moveDown(0.5);
  for (const item of order.items) {
    doc.fontSize(10).text(
      `${item.nameSnapshot} | Quantity: ${item.quantity} | Unit: BDT ${item.unitPriceSnapshot} | Line: BDT ${item.lineTotal}`
    );
  }

  doc.moveDown();
  doc.fontSize(10)
    .text(`Subtotal: BDT ${order.subtotal}`)
    .text(`Delivery fee: BDT ${order.deliveryFee}`)
    .text(`Grand total: BDT ${order.grandTotal}`, { continued: false });
  doc.end();
}

export async function downloadCustomerInvoice(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      return response.status(400).json({ message: "Invalid order ID." });
    }
    const order = await Order.findOne({
      _id: request.params.id,
      customerAccount: request.customer._id,
    });
    if (!order) return response.status(404).json({ message: "Order not found." });
    sendInvoice(order, response);
  } catch (error) {
    next(error);
  }
}

export async function downloadAdminInvoice(request, response, next) {
  try {
    if (!mongoose.isValidObjectId(request.params.id)) {
      return response.status(400).json({ message: "Invalid order ID." });
    }
    const order = await Order.findById(request.params.id);
    if (!order) return response.status(404).json({ message: "Order not found." });
    sendInvoice(order, response);
  } catch (error) {
    next(error);
  }
}
