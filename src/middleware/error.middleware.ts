import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/app-error.js";

export const errorMiddleware = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400 &&
    "body" in error
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON format",
      errors: [
        {
          field: "body",
          message: "Request body contains malformed JSON",
        },
      ],
    });
  }


  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.errors?.length ? { errors: error.errors } : {}),
    });
  }


  console.error("Unexpected error:", error);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
