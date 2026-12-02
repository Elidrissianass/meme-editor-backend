import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { HttpError } from "@/utils/httpError";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    return res
      .status(err.status)
      .json({ error: { code: err.code, message: err.message } });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: "validation_error",
        message: err.issues[0]?.message ?? "Invalid request.",
      },
    });
  }
  if (err?.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ error: { code: "validation_error", message: "Invalid JSON." } });
  }
  console.error(err);
  res.status(500).json({
    error: { code: "internal_error", message: "Something went wrong." },
  });
};
