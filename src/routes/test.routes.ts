import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  res.json({ message: "Get test route" });
});

export default router;
