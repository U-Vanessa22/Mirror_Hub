# Vercel deployment setup

The site and admin API deploy together from the `mirror-hub-web` directory.
The API stores application state in Neon Postgres and uploaded photos in Vercel
Blob; it does not rely on Vercel's temporary function filesystem.

## Connect storage

1. In the Vercel project, create a Neon Postgres store and connect it to both
   Production and Preview. The integration must provide `DATABASE_URL`.
2. Create a **public** Vercel Blob store and connect it to Production and
   Preview. Enable the read/write token environment variable so
   `BLOB_READ_WRITE_TOKEN` is available to the upload-token endpoint. The Blob
   SDK uses the connected store's Vercel credentials for server-side writes.
3. Add a strong `ADMIN_TOKEN` environment variable to both Production and
   Preview. Keep it private; it is not the token previously used by a local
   terminal unless you intentionally set the same value.
4. If the deployed About video is still only a few bytes or will not play,
   enable Git LFS for the Vercel project and redeploy so Vercel downloads the
   actual video instead of serving its small LFS pointer file.

## Migrate existing local data

Do this before the first request to the deployed API. Link the local project to
the Vercel project if needed, then pull its Production environment variables
into the ignored `.env.local` file and run the guarded one-time migration:

```powershell
npx vercel env pull .env.local --environment production
npm run migrate:vercel
```

The migration refuses to overwrite an existing Neon state row. It imports the
local JSON state and any referenced uploaded images, replacing local `/media/`
URLs with their Vercel Blob URLs. Do not visit the deployed site or call
`/api/site` until the migration is complete; the first API request initializes
an empty database if no migration has run.

## Deploy and verify

After the migration completes and storage/environment variables are connected,
redeploy. Check `/api/site` returns JSON; an unauthenticated request to
`/api/admin/bookings` should return `401`, not an HTML page or a
service-unavailable error. Then enter the configured `ADMIN_TOKEN` in the
dashboard.

The local JSON database and its uploaded files are not copied to Neon or Blob
automatically. Keep the existing local data and uploaded files as a backup
until the migrated site and dashboard are verified.
