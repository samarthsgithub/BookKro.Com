import { RequestHandler } from "express";
import { Role } from "../../generated/prisma/client";
import { AppError } from "../utils/app-error";
import { AuthenticatedRequest } from "./authenticate";

export const requireAdmin: RequestHandler = (req, _res, next) => {
  const { role } = (req as AuthenticatedRequest).user;

  if (role !== Role.ADMIN) {
    throw new AppError(403, "FORBIDDEN", "Admin access required.");
  }

  next();
};
