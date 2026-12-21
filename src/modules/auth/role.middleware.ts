import { Request, Response, NextFunction } from "express";
import { AppError } from "../../utils/app-error.js";
import { UserRole } from "./auth.interface.js";

export const authorizeRole = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, "Authentication required"));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, "You do not have permission to perform this action"),
      );
    }

    next();
  };
};
