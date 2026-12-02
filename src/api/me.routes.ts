import { Router } from "express";
import { pool } from "@/database/db";
import { requireAuth } from "@/middleware/requireAuth";
import type { AuthUser } from "@/services/token.service";
import { HttpError } from "@/utils/httpError";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  const { id } = res.locals.user as AuthUser;
  const { rows } = await pool.query<AuthUser>(
    "select id, email from users where id = $1",
    [id],
  );
  if (!rows[0]) throw new HttpError(401, "unauthorized", "User not found.");
  res.json({ user: rows[0] });
});

export default router;
