import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";

import env from "../config/env.js";
import { AppError } from "../utils/app-error.js";
import { UserRole } from "../modules/auth/auth.interface.js";

interface TokenPayload extends JwtPayload {
  id: number;
  role: UserRole;
}

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError(401, "Authentication token is required");
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      throw new AppError(401, "Authentication token is required");
    }

    const decoded = jwt.verify(token, env.jwt_secret as string);

    if (typeof decoded === "string") {
      throw new AppError(401, "Invalid authentication token");
    }

    const payload = decoded as TokenPayload;

    if (
      !Number.isInteger(payload.id) ||
      !["attendee", "organizer"].includes(payload.role)
    ) {
      throw new AppError(401, "Invalid authentication token");
    }

    req.user = {
      id: payload.id,
      role: payload.role,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
    } else {
      next(new AppError(401, "Invalid or expired authentication token"));
    }
  }
};
