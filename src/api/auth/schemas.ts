import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email());

export const requestCodeBody = z.object({ email });
export const verifyCodeBody = z.object({
  email,
  code: z.string().regex(/^\d{6}$/, "The code must be 6 digits."),
});
