import { Router } from "express";
import { createOrder, myOrders, allOrders, updateOrderStatus } from "../controllers/orderController.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();
router.post("/", protect, createOrder);
router.get("/mine", protect, myOrders);
router.get("/", protect, adminOnly, allOrders);
router.patch("/:id/status", protect, adminOnly, updateOrderStatus);
export default router;
