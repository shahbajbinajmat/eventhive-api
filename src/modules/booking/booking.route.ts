import express from "express";

import { bookingController } from "./booking.controller.js";
import { bookingValidation } from "./booking.validation.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  bookingValidation.validateCreateBooking,
  bookingController.createBooking,
);

router.get("/", authMiddleware, bookingController.getMyBookings);

router.patch("/:id/cancel", authMiddleware, bookingController.cancelBooking);

export default router;
