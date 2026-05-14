# ReadU API

## Database Policy

ReadU uses PostgreSQL.

- Development can use a local database for fast iteration.
- Staging and production must use a managed PostgreSQL instance and provide `DATABASE_URL`.
- The API refuses to run in `NODE_ENV=production` without `DATABASE_URL`.

## Local Database Options

### Option 1: Homebrew PostgreSQL

Current local verification used:

```bash
DATABASE_URL=postgres://localhost:5432/readu
```

The database name is `readu`.

### Option 2: Docker Compose PostgreSQL

Start PostgreSQL and the database UI:

```bash
docker compose up -d db db-ui
```

Use this API connection string:

```bash
DATABASE_URL=postgres://readu:readu@localhost:54322/readu
```

Open the database UI:

```text
http://localhost:8082
```

Adminer login:

- System: PostgreSQL
- Server: db
- Username: readu
- Password: readu
- Database: readu

## Seed Data

Run:

```bash
npm run db:setup
```

This applies `sql/schema.sql` and `sql/seed.sql`.

## Object Storage Policy

Current status:

- Development uses `STORAGE_PROVIDER=dev`, which returns `readu-dev-upload://...` placeholder upload URLs.
- Cloudflare R2 / S3-compatible provider code exists.
- R2 non-secret config is known: bucket `readdit`, account `c88b915bb022697aa22d01cc053164ce`, S3 API endpoint `https://c88b915bb022697aa22d01cc053164ce.r2.cloudflarestorage.com`, and public asset domain `readdit.ai`.
- R2 access key ID and secret access key are configured in local ignored `.env`; never commit them.
- Real signed upload and public asset access have been verified with `npm run storage:verify`.
- Production must not use `STORAGE_PROVIDER=dev`.

To establish Cloudflare R2 later:

1. Set these environment variables:

```bash
STORAGE_PROVIDER=r2
STORAGE_BUCKET=readdit
STORAGE_REGION=auto
STORAGE_ENDPOINT=https://c88b915bb022697aa22d01cc053164ce.r2.cloudflarestorage.com
STORAGE_ACCESS_KEY_ID=<R2_ACCESS_KEY_ID>
STORAGE_SECRET_ACCESS_KEY=<R2_SECRET_ACCESS_KEY>
STORAGE_PUBLIC_BASE_URL=https://readdit.ai
```

2. Run the storage verification script:

```bash
npm run storage:verify
```

This creates a short-lived signed upload URL, uploads a small verification object, and checks that the object can be read through `STORAGE_PUBLIC_BASE_URL`.

## Recording Upload Flow

The production-like recording flow is:

1. `POST /recording-upload-sessions` creates an upload session and returns a short-lived upload URL.
2. The client uploads the local recording file with `PUT <uploadUrl>`.
3. `POST /recording-upload-sessions/:id/complete` marks the upload session and audio asset as uploaded.
4. `POST /recordings/publish` publishes the recording.

`npm run smoke:api` covers this flow. When `STORAGE_PROVIDER=r2`, the smoke test performs a real R2 `PUT` before publishing.
