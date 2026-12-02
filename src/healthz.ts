import { Router } from "express";
import { pool } from "@/database/db";

const router = Router();

router.get("/", async (_req, res) => {
  await pool.query("select 1");
  res.json({ status: "ok", db: "ok" });
});

export default router;
