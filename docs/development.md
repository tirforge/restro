# Development — restro

ElitaleRestro — restaurant management platform: POS, KDS, inventory, billing, QR guest ordering (TypeScript). Feature plans live in `.plan/`; env template in `.env.example`.

## Commands (from this repo's manifests)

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

## Editing

- Keep changes scoped; read the nearest README/manifest before editing a subsystem.
- Regenerate this docs folder when layout or run commands change (it mirrors the committed tree at generation time).
