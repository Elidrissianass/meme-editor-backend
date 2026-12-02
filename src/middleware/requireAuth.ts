import type { RequestHandler } from "express";
import { verifyAccessToken } from "@/services/token.service";
import { HttpError } from "@/utils/httpError";

// On success, the user is in res.locals.user for the next handlers.
export const requireAuth: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new HttpError(401, "unauthorized", "Missing token.");

  try {
    res.locals.user = verifyAccessToken(token);
  } catch {
    throw new HttpError(401, "unauthorized", "Invalid or expired token.");
  }
  next();
};
