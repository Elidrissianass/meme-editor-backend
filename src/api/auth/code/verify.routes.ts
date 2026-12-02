import { Router } from "express";
import { verifyCode } from "@/services/otp.service";
import { createSession } from "@/services/token.service";
import { verifyCodeBody } from "@/api/auth/schemas";

const router = Router();

router.post("/", async (req, res) => {
  const { email, code } = verifyCodeBody.parse(req.body);
  const user = await verifyCode(email, code);
  res.json(createSession(user));
});

export default router;
