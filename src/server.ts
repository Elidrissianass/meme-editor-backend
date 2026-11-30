import app from "./app";
import { pool } from "./database/db";

const APP_PORT = process.env.APP_PORT || 3000;

async function bootstrap() {
  try {
    await pool.query("SELECT 1");
    console.log("PostgreSQL connected successfully");

    app.listen(APP_PORT, () => {
      console.log(`App running on port ${APP_PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
}

bootstrap();
