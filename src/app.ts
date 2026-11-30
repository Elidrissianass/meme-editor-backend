import express from "express";
import testRoutes from "./routes/test.routes";
import healthzRoutes from "./healthz";

const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "API is running!" });
});

app.use("/test", testRoutes);
app.use("/healthz", healthzRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: "Not Found" });
});

export default app;
