import type { Request, Response, NextFunction, RequestHandler } from "express";
import { AppError, type IErrorDetail } from "../../utils/app-error.js";

const validateSignup: RequestHandler = (req, _res, next) => {
  const body = req.body ?? {};
  const errors: IErrorDetail[] = [];

  const allowedFields = ["name", "email", "password", "role"];

  const extraFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  );

  for (const field of extraFields) {
    errors.push({
      field,
      message: "This field is not allowed",
    });
  }

  const { name, email, password, role } = body;

  if (typeof name !== "string" || !name.trim()) {
    errors.push({
      field: "name",
      message: "Name is required",
    });
  }

  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({
      field: "email",
      message: "Please provide a valid email address",
    });
  }

  if (typeof password !== "string" || !password) {
    errors.push({
      field: "password",
      message: "Password is required",
    });
  }

  if (role !== undefined && role !== "attendee" && role !== "organizer") {
    errors.push({
      field: "role",
      message: "Role must be attendee or organizer",
    });
  }

  if (errors.length > 0) {
    return next(new AppError(400, "Validation failed", errors));
  }

  next();
};

const validateLogin: RequestHandler = (req, _res, next) => {
  const body = req.body ?? {};
  const errors: IErrorDetail[] = [];

  const allowedFields = ["email", "password"];

  const extraFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field),
  );

  for (const field of extraFields) {
    errors.push({
      field,
      message: "This field is not allowed",
    });
  }

  const { email, password } = body;

  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({
      field: "email",
      message: "Please provide a valid email address",
    });
  }

  if (typeof password !== "string" || !password) {
    errors.push({
      field: "password",
      message: "Password is required",
    });
  }

  if (errors.length > 0) {
    return next(new AppError(400, "Validation failed", errors));
  }

  next();
};

export const authValidation = {
  validateSignup,
  validateLogin,
};
