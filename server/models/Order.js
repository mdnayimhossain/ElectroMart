import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  customer: {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true }
  },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: String,
    image: String,
    price: Number,
    quantity: Number
  }],
  subtotal: { type: Number, required: true },
  shipping: { type: Number, default: 80 },
  total: { type: Number, required: true },
  paymentMethod: { type: String, enum: ["cod", "sslcommerz"], default: "cod" },
  tranId: { type: String, unique: true, sparse: true },
  valId: { type: String, default: "" },
  bankTransactionId: { type: String, default: "" },
  paymentStatusDetail: { type: String, default: "" },
  paymentStatus: { type: String, enum: ["pending", "paid", "failed", "review"], default: "pending" },
  status: { type: String, enum: ["Processing", "Confirmed", "Shipped", "Delivered", "Cancelled"], default: "Processing" }
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);
