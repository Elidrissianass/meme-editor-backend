# Meme Generator (backend)

REST API for the meme generator: passwordless login (email + code), image upload to a bucket, and a public gallery.

- **Live API:** https://meme-editor-backend-production.up.railway.app (`GET /healthz`)
- **Client repo:** [meme-editor-client](https://github.com/Elidrissianass/meme-editor-client)

Built as the SUPINFO admission mini-project ("Générateur de mèmes").

## Stack

Node 24, Express 5, TypeScript, PostgreSQL (`pg`), S3-compatible bucket (`@aws-sdk/client-s3`), `sharp`, `multer`, `zod`, `jsonwebtoken`. Email through the Brevo HTTP API.

## Endpoints

| Route | Access | What |
|---|---|---|
| `GET /healthz` | public | Service and database alive |
| `POST /auth/code/request` | public | Send a 6-digit code (60 s cooldown per email) |
| `POST /auth/code/verify` | public | Check the code, return `{ accessToken, expiresAt, user }` |
| `GET /me` | login | Current user |
| `GET /memes?cursor=&limit=` | public | Gallery page, newest first (limit 1 to 50, default 12) |
| `GET /memes/:id` | public | One meme |
| `GET /memes/:id/image` | public | Image bytes, cached for 1 year (`immutable`) |
| `POST /memes` | login | Multipart upload, field `image`, 15 MB max |

Every error has one shape: `{ "error": { "code": "invalid_code", "message": "..." } }`.

## How it works

**Login.** The user asks for a code. The server makes a random 6-digit code, stores only its **HMAC** (with a server secret), and emails it. The code lasts 10 minutes, works once, and locks after 5 wrong tries. All failures return the same error, so an attacker can't tell "wrong" from "expired". A correct code returns a JWT (HS256, 24 h) that the client sends as `Authorization: Bearer ...`.

**Upload.** `requireAuth`, then `multer` (one file, in memory), then `sharp` (decode, fix rotation, scale to 1600 px max, re-encode to WebP). The bytes go to the bucket **first**, then the row goes to Postgres. If the insert fails, the worst case is an unused file, never a row pointing to nothing. Re-encoding proves the file is a real image and strips metadata like GPS.

**Gallery.** Keyset pagination on `(created_at, id)` with an opaque cursor. It stays fast on big tables and stable while new memes arrive. The API proxies images, so the bucket stays private.

**Storage.** Only `storage.service.ts` knows S3. Changing provider means changing that one file.

**Email.** `email.service.ts` is an adapter. With a Brevo key it sends a real email. Without one (local dev only) it prints the code in the server console. In production the key is required at startup.

**Migrations.** One idempotent `schema.sql` (`if not exists`), run by `npm run migrate` and **not** by the app. On Railway it runs as a pre-deploy command, so the API never changes the schema itself.

## Run locally

Needs Node 24, a PostgreSQL database and an S3-compatible bucket.

```bash
npm install
cp .env-example .env     # fill in the values below
npm run migrate          # create the tables
npm run dev              # http://localhost:PORT
```

| Variable | What |
|---|---|
| `NODE_ENV` | `production` on Railway. In production the email variables are required. |
| `PORT` | Server port |
| `JWT_SECRET` | Secret used to sign tokens |
| `CODE_HASH_SECRET` | Secret used to hash login codes |
| `CORS_ORIGIN` | Allowed client origins, comma separated (for example `http://localhost:5173`) |
| `PGHOST` `PGPORT` `POSTGRES_DB` `POSTGRES_USER` `POSTGRES_PASSWORD` | Database |
| `ENDPOINT` `REGION` `BUCKET` `ACCESS_KEY_ID` `SECRET_ACCESS_KEY` | Bucket (S3 API) |
| `BREVO_API_KEY` `EMAIL_SENDER` `EMAIL_SENDER_NAME` | Email. Optional in dev: without a key the code is printed in the console. |

Never commit `.env`. The server refuses to start if a required variable is missing.

## Scripts

| Command | What |
|---|---|
| `npm run dev` | Dev server with reload |
| `npm run build` | Compile to `dist/` and copy `schema.sql` |
| `npm start` | Run the build |
| `npm run migrate` | Apply `schema.sql` (dev) |
| `npm run migrate:prod` | Apply `schema.sql` from `dist/` (Railway pre-deploy) |

## Project structure

```
src/
  api/          routes and zod schemas (auth, me, memes)
  config/       env variables, read once at startup
  database/     pool, schema.sql, migrate script
  middleware/   requireAuth, upload (multer)
  services/     otp, token, email, image, storage, meme
  utils/        HttpError, error handler, upload limits
```

## CI and deploy

- **CI:** GitHub Actions runs a typecheck and a build on every push and pull request.
- **Deploy:** Railway builds on every push. The pre-deploy command is `npm run migrate:prod`, then `npm start`.

## Known limits

- No moderation on the public gallery.
- Images are served through the API (no CDN) and held in memory (no streaming). Fine for small WebP files.
- A failed database insert after an upload leaves an unused file in the bucket.
- A JWT can't be revoked before it expires. Logout only deletes it on the client.
- No rate limit per IP yet, only the 60 s cooldown per email.
- No migration history table. A real team would use a tool like node-pg-migrate.
- Login emails are sent from a personal verified address (no own domain), so they could land in spam.
- No automated tests yet.
