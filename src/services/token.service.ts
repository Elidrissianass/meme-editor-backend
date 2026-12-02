import jwt from "jsonwebtoken";
import { config } from "@/config/config";

const TOKEN_TTL_SECONDS = 24 * 60 * 60; // 24h

export type AuthUser = { id: string; email: string };

export function createSession(user: AuthUser) {
  const accessToken = jwt.sign({ email: user.email }, config.jwtSecret, {
    subject: user.id,
    expiresIn: TOKEN_TTL_SECONDS,
    algorithm: "HS256",
  });
  const expiresAt = new Date(
    Date.now() + TOKEN_TTL_SECONDS * 1000,
  ).toISOString();
  return { accessToken, expiresAt, user };
}

export function verifyAccessToken(token: string): AuthUser {
  const payload = jwt.verify(token, config.jwtSecret, {
    algorithms: ["HS256"],
  });
  if (
    typeof payload === "string" ||
    !payload.sub ||
    typeof payload.email !== "string"
  ) {
    throw new Error("Invalid token payload");
  }
  return { id: payload.sub, email: payload.email };
}
