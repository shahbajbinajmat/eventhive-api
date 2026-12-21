import type { Request, Response, NextFunction } from "express";
import { AppError, type IErrorDetail } from "../../utils/app-error.js";

const validateCreateBooking = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const body = req.body ?? {};
  const errors: IErrorDetail[] = [];

  const { event_id, tickets_booked } = body;

  if (!Number.isInteger(event_id) || event_id <= 0) {
    errors.push({
      field: "event_id",
      message: "Event ID must be a positive integer",
    });
  }

  if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
    errors.push({
      field: "tickets_booked",
      message: "Tickets booked must be a positive integer",
    });
  }

  const allowedFields = ["event_id", "tickets_booked"];

  for (const field of Object.keys(body)) {
    if (!allowedFields.includes(field)) {
      errors.push({
        field,
        message: "This field is not allowed",
      });
    }
  }

  if (errors.length > 0) {
    return next(new AppError(400, "Validation failed", errors));
  }

  next();
};

export const bookingValidation = {
  validateCreateBooking,
};
