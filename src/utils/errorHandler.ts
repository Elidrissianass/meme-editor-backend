import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import multer from "multer";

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
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(413)
        .json({
          error: {
            code: "payload_too_large",
            message: "The image is too large.",
          },
        });
    }
    return res
      .status(400)
      .json({ error: { code: "validation_error", message: err.message } });
  }
  console.error(err);
  res.status(500).json({
    error: { code: "internal_error", message: "Something went wrong." },
  });
};
