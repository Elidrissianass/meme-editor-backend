import { randomUUID } from "node:crypto";
import { z } from "zod";
import { pool } from "@/database/db";
import type { ProcessedImage } from "@/services/image.service";
import { getObject, putObject } from "@/services/storage.service";
import { HttpError } from "@/utils/httpError";

export type Meme = {
  id: string;
  width: number;
  height: number;
  createdAt: string;
};

type MemeRow = { id: string; width: number; height: number; created_at: Date };

const toMeme = (row: MemeRow): Meme => ({
  id: row.id,
  width: row.width,
  height: row.height,
  createdAt: row.created_at.toISOString(),
});

const cursorSchema = z.object({ ts: z.iso.datetime(), id: z.uuid() });
type Cursor = z.infer<typeof cursorSchema>;

const encodeCursor = (c: Cursor) =>
  Buffer.from(JSON.stringify(c)).toString("base64url");

export function decodeCursor(raw: string): Cursor {
  try {
    return cursorSchema.parse(
      JSON.parse(Buffer.from(raw, "base64url").toString("utf8")),
    );
  } catch {
    throw new HttpError(400, "invalid_cursor", "Invalid cursor.");
  }
}

export async function createMeme(
  userId: string,
  image: ProcessedImage,
): Promise<Meme> {
  const id = randomUUID();
  const storageKey = `memes/${id}`;

  await putObject(storageKey, image.data, image.mimeType);

  const { rows } = await pool.query<MemeRow>(
    `insert into memes (id, user_id, storage_key, mime_type, width, height)
     values ($1, $2, $3, $4, $5, $6)
     returning id, width, height, created_at`,
    [id, userId, storageKey, image.mimeType, image.width, image.height],
  );
  return toMeme(rows[0]);
}

export async function listMemes(limit: number, cursor?: Cursor) {
  const { rows } = await pool.query<MemeRow & { cursor_ts: string }>(
    `select id, width, height, created_at,
            to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') as cursor_ts
       from memes
      where $1::timestamptz is null
         or (created_at, id) < ($1::timestamptz, $2::uuid)
      order by created_at desc, id desc
      limit $3`,
    [cursor?.ts ?? null, cursor?.id ?? null, limit + 1],
  );

  const page = rows.slice(0, limit);
  const last = page.at(-1);
  const nextCursor =
    rows.length > limit && last
      ? encodeCursor({ ts: last.cursor_ts, id: last.id })
      : null;

  return { items: page.map(toMeme), nextCursor };
}

export async function getMeme(id: string): Promise<Meme | null> {
  const { rows } = await pool.query<MemeRow>(
    "select id, width, height, created_at from memes where id = $1",
    [id],
  );
  return rows[0] ? toMeme(rows[0]) : null;
}

export async function getMemeImage(id: string) {
  const { rows } = await pool.query<{ storage_key: string; mime_type: string }>(
    "select storage_key, mime_type from memes where id = $1",
    [id],
  );
  if (!rows[0]) return null;
  const data = await getObject(rows[0].storage_key);
  return data ? { data, mimeType: rows[0].mime_type } : null;
}
