import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Product from "./models/Product.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL?.split(",") || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "ElectroMart API" }));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);

app.use((req, res) => res.status(404).json({ message: "Route not found." }));
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ message: "A record with this value already exists." });
  res.status(err.status || 500).json({ message: err.message || "Server error." });
});

async function seedAdmin() {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  const exists = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (!exists) {
    await User.create({
      name: ADMIN_NAME || "Store Admin",
      email: ADMIN_EMAIL.toLowerCase(),
      password: await bcrypt.hash(ADMIN_PASSWORD, 12),
      role: "admin"
    });
    console.log("Initial admin account created.");
  }
}

async function seedProducts() {
  if (await Product.countDocuments()) return;
  await Product.insertMany([
    { name: "Nova X Pro Smartphone", category: "Smartphones", brand: "Nova", price: 42999, compareAtPrice: 46999, stock: 18, featured: true, image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900", description: "A powerful everyday smartphone with a vivid display and excellent camera." },
    { name: "AeroBook 14 Laptop", category: "Laptops", brand: "Aero", price: 89999, compareAtPrice: 94999, stock: 8, featured: true, image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900", description: "A slim productivity laptop designed for work, study and travel." },
    { name: "Pulse Wireless Headphones", category: "Audio", brand: "Pulse", price: 7499, compareAtPrice: 8999, stock: 35, featured: true, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900", description: "Comfortable wireless audio with rich sound and long battery life." },
    { name: "UltraView 27 Monitor", category: "Monitors", brand: "UltraView", price: 28999, stock: 12, featured: true, image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=900", description: "A crisp large-screen monitor for gaming, creative work and multitasking." },
    { name: "Mechanical RGB Keyboard", category: "Accessories", brand: "KeyLab", price: 4599, stock: 40, image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=900", description: "Tactile mechanical keys with customizable RGB lighting." },
    { name: "Precision Wireless Mouse", category: "Accessories", brand: "KeyLab", price: 2199, stock: 50, image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=900", description: "Ergonomic wireless mouse with precise tracking." },
    { name: "Smart Watch Active", category: "Wearables", brand: "Nova", price: 5999, stock: 24, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900", description: "A versatile smart watch for daily activity and notifications." },
    { name: "Portable Bluetooth Speaker", category: "Audio", brand: "Pulse", price: 3499, stock: 28, image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=900", description: "Portable speaker with room-filling sound." }
  ]);
  console.log("Demo products seeded.");
}

const port = process.env.PORT || 5000;
connectDB().then(async () => {
  await seedAdmin();
  await seedProducts();
  app.listen(port, () => console.log(`ElectroMart API listening on ${port}`));
}).catch((error) => {
  console.error("Database connection failed:", error.message);
  process.exit(1);
});
