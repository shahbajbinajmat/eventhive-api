import express from "express";

import { eventController } from "./event.controller.js";
import { eventValidation } from "./event.validation.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import { authorizeRole } from "../auth/role.middleware.js";

const router = express.Router();

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);

router.post(
  "/",
  authMiddleware,
  authorizeRole("organizer"),
  eventValidation.validateCreateEvent,
  eventController.createEvent,
);

router.patch(
  "/:id",
  authMiddleware,
  authorizeRole("organizer"),
  eventValidation.validateUpdateEvent,
  eventController.updateEvent,
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRole("organizer"),
  eventController.deleteEvent,
);

export default router;
