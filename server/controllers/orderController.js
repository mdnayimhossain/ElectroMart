import crypto from "node:crypto";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const gatewayBase = () => process.env.SSLCOMMERZ_SANDBOX === "true"
  ? "https://sandbox.sslcommerz.com" : "https://securepay.sslcommerz.com";
const frontend = () => (process.env.CLIENT_URL || "http://localhost:5173").split(",")[0].replace(/\/$/, "");

async function validatePayment(valId) {
  const params = new URLSearchParams({
    val_id: valId,
    store_id: process.env.SSLCOMMERZ_STORE_ID || "",
    store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD || "",
    v: "1", format: "json"
  });
  const response = await fetch(`${gatewayBase()}/validator/api/validationserverAPI.php?${params}`);
  if (!response.ok) throw new Error("Could not validate payment with SSLCommerz.");
  return response.json();
}

async function markOrderPaid(tranId, valId) {
  const order = await Order.findOne({ tranId });
  if (!order) return null;
  if (order.paymentStatus === "paid") return order;
  const validation = await validatePayment(valId);
  const validStatuses = ["VALID", "VALIDATED"];
  if (!validStatuses.includes(String(validation.status).toUpperCase()) ||
      Number(validation.amount) !== Number(order.total) ||
      validation.currency !== "BDT" || validation.tran_id !== tranId) {
    throw new Error("Payment validation failed. Order remains unpaid.");
  }
  // Conditional update makes browser callbacks and IPN idempotent.
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, paymentStatus: "pending" },
    { $set: { paymentStatus: "paid", paymentStatusDetail: "VALIDATED", valId, bankTransactionId: validation.bank_tran_id || "", status: "Confirmed" } },
    { new: true }
  );
  if (updated) {
    for (const row of order.items) {
      const result = await Product.updateOne({ _id: row.product, stock: { $gte: row.quantity } }, { $inc: { stock: -row.quantity } });
      if (result.modifiedCount !== 1) {
        await Order.updateOne({ _id: order._id }, { $set: { paymentStatus: "review", status: "Processing" } });
        throw new Error("Payment received, but stock needs administrator review.");
      }
    }
    return updated;
  }
  return Order.findById(order._id);
}

export const createOrder = asyncHandler(async (req, res) => {
  const { items, customer, paymentMethod = "cod" } = req.body;
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: "Your cart is empty." });
  if (!customer?.name || !customer?.phone || !customer?.address || !customer?.city) return res.status(400).json({ message: "Please complete all delivery details." });
  if (!["cod", "sslcommerz"].includes(paymentMethod)) return res.status(400).json({ message: "Unsupported payment method." });
  if (paymentMethod === "sslcommerz" && (!process.env.SSLCOMMERZ_STORE_ID || !process.env.SSLCOMMERZ_STORE_PASSWORD || !process.env.API_PUBLIC_URL)) {
    return res.status(503).json({ message: "Online payment is not fully configured. The store administrator must add SSLCOMMERZ credentials and a public HTTPS API URL." });
  }

  const orderItems = [];
  let subtotal = 0;
  for (const row of items) {
    const product = await Product.findById(row.productId);
    const quantity = Math.floor(Number(row.quantity));
    if (!product || !Number.isInteger(quantity) || quantity < 1) return res.status(400).json({ message: "One or more cart items are invalid." });
    if (product.stock < quantity) return res.status(409).json({ message: `${product.name} does not have enough stock.` });
    orderItems.push({ product: product._id, name: product.name, image: product.image, price: product.price, quantity });
    subtotal += product.price * quantity;
  }
  const shipping = subtotal >= 5000 ? 0 : 80;
  const total = subtotal + shipping;
  const tranId = `EM${Date.now()}${crypto.randomBytes(3).toString("hex")}`;
  const order = await Order.create({
    customer: { ...customer, user: req.user.id, email: req.user.email },
    items: orderItems, subtotal, shipping, total, paymentMethod,
    paymentStatus: "pending", tranId
  });

  if (paymentMethod === "cod") {
    for (const row of orderItems) await Product.findByIdAndUpdate(row.product, { $inc: { stock: -row.quantity } });
    return res.status(201).json({ order, paymentRequired: false });
  }

  const payload = new URLSearchParams({
    store_id: process.env.SSLCOMMERZ_STORE_ID,
    store_passwd: process.env.SSLCOMMERZ_STORE_PASSWORD,
    total_amount: total.toFixed(2), currency: "BDT", tran_id: tranId,
    success_url: `${process.env.API_PUBLIC_URL}/api/payments/sslcommerz/success`,
    fail_url: `${process.env.API_PUBLIC_URL}/api/payments/sslcommerz/fail`,
    cancel_url: `${process.env.API_PUBLIC_URL}/api/payments/sslcommerz/cancel`,
    ipn_url: `${process.env.API_PUBLIC_URL}/api/payments/sslcommerz/ipn`,
    cus_name: customer.name, cus_email: req.user.email, cus_phone: customer.phone,
    cus_add1: customer.address, cus_city: customer.city, cus_country: "Bangladesh",
    shipping_method: "NO", product_name: orderItems.map(i => i.name).slice(0, 5).join(", ").slice(0, 250),
    product_category: "Electronics", product_profile: "general",
    value_a: String(order._id)
  });
  const response = await fetch(`${gatewayBase()}/gwprocess/v4/api.php`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: payload
  });
  const gateway = await response.json();
  if (!response.ok || gateway.status !== "SUCCESS" || !gateway.GatewayPageURL) {
    await Order.findByIdAndUpdate(order._id, { paymentStatus: "failed", paymentStatusDetail: gateway.failedreason || "Gateway initialization failed" });
    return res.status(502).json({ message: gateway.failedreason || "Could not start secure payment. Please try again." });
  }
  res.status(201).json({ order, paymentRequired: true, paymentUrl: gateway.GatewayPageURL });
});

export const sslSuccess = asyncHandler(async (req, res) => {
  const { tran_id: tranId, val_id: valId } = req.body;
  try {
    if (!tranId || !valId) throw new Error("Missing payment reference.");
    const order = await markOrderPaid(tranId, valId);
    if (!order) throw new Error("Order not found.");
    return res.redirect(`${frontend()}/payment/result?status=success&order=${order._id}`);
  } catch (error) {
    return res.redirect(`${frontend()}/payment/result?status=failed&message=${encodeURIComponent(error.message)}`);
  }
});

export const sslFail = asyncHandler(async (req, res) => {
  const tranId = req.body.tran_id;
  if (tranId) await Order.updateOne({ tranId, paymentStatus: "pending" }, { $set: { paymentStatus: "failed", paymentStatusDetail: "Gateway reported failure" } });
  res.redirect(`${frontend()}/payment/result?status=failed`);
});
export const sslCancel = asyncHandler(async (req, res) => {
  const tranId = req.body.tran_id;
  if (tranId) await Order.updateOne({ tranId, paymentStatus: "pending" }, { $set: { paymentStatus: "failed", paymentStatusDetail: "Customer cancelled payment" } });
  res.redirect(`${frontend()}/payment/result?status=cancelled`);
});
export const sslIpn = asyncHandler(async (req, res) => {
  const { tran_id: tranId, val_id: valId } = req.body;
  if (!tranId || !valId) return res.status(400).send("Missing payment reference");
  await markOrderPaid(tranId, valId);
  res.status(200).send("IPN processed");
});

export const myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ "customer.user": req.user.id }).sort({ createdAt: -1 });
  res.json(orders);
});
export const allOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
});
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const allowed = ["Processing", "Confirmed", "Shipped", "Delivered", "Cancelled"];
  if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid order status." });
  const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!order) return res.status(404).json({ message: "Order not found." });
  res.json(order);
});
