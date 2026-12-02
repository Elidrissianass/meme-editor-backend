import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { config } from "@/config/config";
import { pool } from "@/database/db";
import { HttpError } from "@/utils/httpError";
import { sendLoginCode } from "@/services/email.service";

const CODE_TTL_MINUTES = 10;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_FAILED_ATTEMPTS = 5;

function hashCode(email: string, code: string) {
  return createHmac("sha256", config.codeHashSecret)
    .update(`${email}:${code}`)
    .digest("hex");
}

export async function requestCode(email: string) {
  const recent = await pool.query(
    `select 1 from login_codes
      where email = $1 and created_at > now() - make_interval(secs => $2)
      limit 1`,
    [email, RESEND_COOLDOWN_SECONDS],
  );
  if (recent.rowCount) {
    throw new HttpError(
      429,
      "rate_limited",
      "Please wait a minute before asking for a new code.",
    );
  }

  // randomInt uses a secure random source (not Math.random).
  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  await pool.query(
    `insert into login_codes (email, code_hash, expires_at)
     values ($1, $2, now() + make_interval(mins => $3))`,
    [email, hashCode(email, code), CODE_TTL_MINUTES],
  );

  try {
    await sendLoginCode(email, code);
  } catch (err) {
    console.error(err);
    throw new HttpError(
      503,
      "email_unavailable",
      "Could not send the code. Try again later.",
    );
  }
}

type CodeRow = {
  id: string;
  code_hash: string;
  failed_attempts: number;
  usable: boolean;
};

export async function verifyCode(email: string, code: string) {
  // Only the latest code counts. Older codes are dead.
  const { rows } = await pool.query<CodeRow>(
    `select id, code_hash, failed_attempts,
            (consumed_at is null and expires_at > now()) as usable
       from login_codes
      where email = $1
      order by created_at desc
      limit 1`,
    [email],
  );
  const row = rows[0];

  const invalid = new HttpError(
    400,
    "invalid_code",
    "This code is invalid or expired.",
  );
  if (!row || !row.usable || row.failed_attempts >= MAX_FAILED_ATTEMPTS)
    throw invalid;

  // Constant-time compare: response time doesn't leak how close the guess was.
  const expected = Buffer.from(row.code_hash, "hex");
  const actual = Buffer.from(hashCode(email, code), "hex");
  if (!timingSafeEqual(expected, actual)) {
    await pool.query(
      "update login_codes set failed_attempts = failed_attempts + 1 where id = $1",
      [row.id],
    );
    throw invalid;
  }

  const consumed = await pool.query(
    "update login_codes set consumed_at = now() where id = $1 and consumed_at is null",
    [row.id],
  );
  if (consumed.rowCount === 0) throw invalid;

  const user = await pool.query<{ id: string; email: string }>(
    `insert into users (email) values ($1)
     on conflict (email) do update set email = excluded.email
     returning id, email`,
    [email],
  );
  return user.rows[0];
}
