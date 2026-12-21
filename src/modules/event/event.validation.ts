import type { Request, Response, NextFunction } from "express";
import { AppError, type IErrorDetail } from "../../utils/app-error.js";

const allowedFields = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
];

const validateCreateEvent = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const body = req.body ?? {};

  const errors: IErrorDetail[] = [];

  const extraFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  );

  for (const field of extraFields) {
    errors.push({
      field,
      message: "This field is not allowed",
    });
  }

  const { title, description, category, date, location, total_seats, price } =
    body;

  const textFields = [
    { field: "title", value: title },
    { field: "description", value: description },
    { field: "category", value: category },
    { field: "location", value: location },
  ];

  for (const item of textFields) {
    if (typeof item.value !== "string" || !item.value.trim()) {
      errors.push({
        field: item.field,
        message: `${item.field} is required`,
      });
    }
  }

  if (
    typeof date !== "string" ||
    !date.trim() ||
    Number.isNaN(Date.parse(date))
  ) {
    errors.push({
      field: "date",
      message: "Please provide a valid date",
    });
  }

  if (!Number.isInteger(total_seats) || total_seats <= 0) {
    errors.push({
      field: "total_seats",
      message: "Total seats must be a positive integer",
    });
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    errors.push({
      field: "price",
      message: "Price must be a non-negative number",
    });
  }

  if (errors.length > 0) {
    return next(new AppError(400, "Validation failed", errors));
  }

  next();
};

const validateUpdateEvent = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const body = req.body ?? {};

  const errors: IErrorDetail[] = [];

  const providedFields = Object.keys(body);

  if (providedFields.length === 0) {
    errors.push({
      field: "body",
      message: "At least one field is required for updating an event",
    });
  }

  const extraFields = providedFields.filter(
    (field) => !allowedFields.includes(field),
  );

  for (const field of extraFields) {
    errors.push({
      field,
      message: "This field cannot be updated",
    });
  }

  const textFields = ["title", "description", "category", "location"];

  for (const field of textFields) {
    if (
      body[field] !== undefined &&
      (typeof body[field] !== "string" || !body[field].trim())
    ) {
      errors.push({
        field,
        message: `${field} must be a non-empty string`,
      });
    }
  }

  if (
    body.date !== undefined &&
    (typeof body.date !== "string" ||
      !body.date.trim() ||
      Number.isNaN(Date.parse(body.date)))
  ) {
    errors.push({
      field: "date",
      message: "Please provide a valid date",
    });
  }

  if (
    body.total_seats !== undefined &&
    (!Number.isInteger(body.total_seats) || body.total_seats <= 0)
  ) {
    errors.push({
      field: "total_seats",
      message: "Total seats must be a positive integer",
    });
  }

  if (
    body.price !== undefined &&
    (typeof body.price !== "number" ||
      !Number.isFinite(body.price) ||
      body.price < 0)
  ) {
    errors.push({
      field: "price",
      message: "Price must be a non-negative number",
    });
  }

  if (errors.length > 0) {
    return next(new AppError(400, "Validation failed", errors));
  }

  next();
};

export const eventValidation = {
  validateCreateEvent,
  validateUpdateEvent,
};
