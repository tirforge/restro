# Getting started — restro

ElitaleRestro — restaurant management platform: POS, KDS, inventory, billing, QR guest ordering (TypeScript). Feature plans live in `.plan/`; env template in `.env.example`.

## Prerequisites (detected from this repo)

- Languages: TypeScript, CSS, JavaScript
- Manifests present: /package.json

## Install & run

- `npm run dev` — `next dev`
- `npm run build` — `next build`
- `npm start` — `next start`
- `npm run lint` — `eslint`
- `npm run test` — `vitest run`
- `npm run test:watch` — `vitest`
- `npm run postinstall` — `prisma generate`
- `npm run db:generate` — `prisma generate`
- `npm run db:migrate` — `prisma migrate dev`
- `npm run db:deploy` — `prisma migrate deploy`
- install first: `npm install`

## Configuration (variable names only, from the repo's own template)

- `DATABASE_URL`
- `AUTH_SECRET`
- `AUTH_URL`
- `AUTH_TRUST_HOST`
- `DEV_ADMIN_USER_ID`
- `TWILLIO_A_SID`
- `TWILLIO_AUTH_SECRET`
- `TWILLIO_PRIMARY_TOKEN`
- `TWILLIO_FROM_NUMBER`
- `AUTH_RESEND_KEY`
- `RESEND_FROM_EMAIL`
- `SUPABASE_S3_ENDPOINT`
- `SUPABASE_S3_REGION`
- `SUPABASE_S3_BUCKET_NAME`
- `SUPABASE_S3_ACCESS_KEY`
- `SUPABASE_S3_SECRET_KEY`
- `CRON_SECRET`

Copy the template (e.g. `.env.example` → `.env.local`) and fill in your own
values locally. Never commit real secrets.
