import express from "express";
import cors from "cors";
import healthzRoutes from "@/healthz";
import { config } from "@/config/config";
import { errorHandler } from "@/utils/errorHandler";

import requestCodeRoutes from "@/api/auth/code/request.routes";
import verifyCodeRoutes from "@/api/auth/code/verify.routes";
import meRoutes from "@/api/me.routes";
import memesRoutes from "@/api/memes/memes.routes";

const app = express();

app.use(cors({ origin: config.corsOrigins }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "API is running!" });
});

app.use("/healthz", healthzRoutes);
app.use("/auth/code/request", requestCodeRoutes);
app.use("/auth/code/verify", verifyCodeRoutes);

app.use("/me", meRoutes);

app.use("/memes", memesRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: { code: "not_found", message: "Not found." } });
});

app.use(errorHandler);

export default app;
