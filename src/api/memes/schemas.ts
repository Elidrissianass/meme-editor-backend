import { z } from "zod";

export const listMemesQuery = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(12),
  cursor: z.string().optional(),
});

export const memeIdParams = z.object({ id: z.uuid() });
