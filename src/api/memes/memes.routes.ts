import { Router } from "express";
import { listMemesQuery, memeIdParams } from "@/api/memes/schemas";
import { requireAuth } from "@/middleware/requireAuth";
import { uploadImage } from "@/middleware/upload.middleware";
import { processImage } from "@/services/image.service";
import {
  createMeme,
  decodeCursor,
  getMeme,
  getMemeImage,
  listMemes,
} from "@/services/meme.service";
import type { AuthUser } from "@/services/token.service";
import { HttpError } from "@/utils/httpError";

const router = Router();

function parseId(params: unknown): string {
  const parsed = memeIdParams.safeParse(params);
  if (!parsed.success) throw new HttpError(404, "not_found", "Meme not found.");
  return parsed.data.id;
}

router.get("/", async (req, res) => {
  const { limit, cursor } = listMemesQuery.parse(req.query);
  res.json(await listMemes(limit, cursor ? decodeCursor(cursor) : undefined));
});

router.get("/:id", async (req, res) => {
  const meme = await getMeme(parseId(req.params));
  if (!meme) throw new HttpError(404, "not_found", "Meme not found.");
  res.json({ meme });
});

router.get("/:id/image", async (req, res) => {
  const image = await getMemeImage(parseId(req.params));
  if (!image) throw new HttpError(404, "not_found", "Meme not found.");
  res.set("Cache-Control", "public, max-age=31536000, immutable");
  res.type(image.mimeType).send(image.data);
});

router.post("/", requireAuth, uploadImage, async (req, res) => {
  if (!req.file)
    throw new HttpError(
      400,
      "invalid_image",
      'No image received (field "image").',
    );
  const user = res.locals.user as AuthUser;
  const image = await processImage(req.file.buffer);
  const meme = await createMeme(user.id, image);
  res.status(201).json({ meme });
});

export default router;
