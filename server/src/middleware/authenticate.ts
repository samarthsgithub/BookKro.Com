import { Request, RequestHandler } from "express";
import { AppError } from "../utils/app-error";
import { AccessTokenPayload, verifyAccessToken } from "../utils/tokens";

export interface AuthenticatedRequest extends Request {
  user: AccessTokenPayload;
}

const BEARER_PREFIX = "Bearer ";

export const authenticate: RequestHandler = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith(BEARER_PREFIX) ? authHeader.slice(BEARER_PREFIX.length) : undefined;

  if (!token) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required.");
  }

  try {
    (req as AuthenticatedRequest).user = verifyAccessToken(token);
    next();
  } catch {
    throw new AppError(401, "UNAUTHORIZED", "Invalid or expired token.");
  }
};
