import { Router } from "express";
import { requestCode } from "@/services/otp.service";
import { requestCodeBody } from "@/api/auth/schemas";

const router = Router();

router.post("/", async (req, res) => {
  const { email } = requestCodeBody.parse(req.body);
  await requestCode(email);
  res.json({ message: "Code sent." });
});

export default router;
