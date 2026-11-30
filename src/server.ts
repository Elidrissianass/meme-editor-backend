import express from "express";
import dotenv from "dotenv";
import testRoutes from "./routes/test.route";
import healthzRoutes from "./healthz";

dotenv.config();

const app = express();

app.use(express.json());

const APP_PORT = process.env.APP_PORT || 3000;

app.get("/", (req, res) => {
  res.json({
    message: "API is running!",
  });
});

app.listen(APP_PORT, () => {
  console.log(`Server running on port ${APP_PORT}`);
});

app.use("/test", testRoutes);
app.use("/healthz", healthzRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: "Not Found",
  });
});
