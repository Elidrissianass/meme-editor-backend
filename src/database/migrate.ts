import { readFile } from "node:fs/promises";
import path from "node:path";
import { pool } from "@/database/db";

async function migrate() {
  const sql = await readFile(path.join(__dirname, "schema.sql"), "utf8");
  await pool.query(sql);
  console.log("Migration done");
}

migrate()
  .catch((err) => {
    console.error("Migration failed:", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
