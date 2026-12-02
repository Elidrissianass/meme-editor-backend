import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env var: ${name}`);
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  jwtSecret: required("JWT_SECRET"),
  codeHashSecret: required("CODE_HASH_SECRET"),
  corsOrigins: required("CORS_ORIGIN")
    .split(",")
    .map((o) => o.trim()),
  db: {
    host: required("PGHOST"),
    port: Number(process.env.PGPORT ?? 5432),
    database: required("POSTGRES_DB"),
    user: required("POSTGRES_USER"),
    password: required("POSTGRES_PASSWORD"),
  },
  bucket: {
    endpoint: required("ENDPOINT"),
    region: process.env.REGION ?? "auto",
    name: required("BUCKET"),
    accessKeyId: required("ACCESS_KEY_ID"),
    secretAccessKey: required("SECRET_ACCESS_KEY"),
  },
};
