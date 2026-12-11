import { Router } from "express";
import { sslSuccess, sslFail, sslCancel, sslIpn } from "../controllers/orderController.js";
const router = Router();
router.post("/sslcommerz/success", sslSuccess);
router.post("/sslcommerz/fail", sslFail);
router.post("/sslcommerz/cancel", sslCancel);
router.post("/sslcommerz/ipn", sslIpn);
export default router;
