
import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  initiatePayment,
  completeDummyPayment,
  failDummyPayment,
} from "./payment.controller";

import AuthCheck from "../../middleware/Auth";

const router = Router();

const paymentLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many payment attempts. Please try again later.",
  },
});

// Initiate demo payment.
router.post(
  "/initiate",
  paymentLimiter,
  AuthCheck(["user"]),
  initiatePayment
);

// Simulate successful payment.
router.post(
  "/dummy/complete",
  paymentLimiter,
  AuthCheck(["user"]),
  completeDummyPayment
);

// Simulate failed payment.
router.post(
  "/dummy/fail",
  paymentLimiter,
  AuthCheck(["user"]),
  failDummyPayment
);

export default router;
