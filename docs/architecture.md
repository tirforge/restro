# Architecture — restro

ElitaleRestro — restaurant management platform: POS, KDS, inventory, billing, QR guest ordering (TypeScript). Feature plans live in `.plan/`; env template in `.env.example`.

## Layout (top two levels, sensitive filenames omitted)

- `.env.example`
- `.github/copilot-instructions.md`
- `.gitignore`
- `.plan/admin-panel.md`
- `.plan/customer-self-ordering.md`
- `.plan/dashboard-analytics.md`
- `.plan/inventory.md`
- `.plan/kds.md`
- `.plan/manager-pin-login.md`
- `.plan/menu-crud.md`
- `.plan/pos-orders.md`
- `.plan/self-order-alerts-and-persistence.md`
- `.plan/self-order-photos-verified-history.md`
- `.plan/settings-profile.md`
- `.plan/staff-login.md`
- `.plan/staff.md`
- `.plan/table-settle.md`
- `.plan/tables.md`
- `.plan/waiter-ordering.md`
- `AGENTS.md`
- `CLAUDE.md`
- `LICENSE`
- `MEMORY.md`
- `README.md`
- `components.json`
- `eslint.config.mjs`
- `next.config.ts`
- `package-lock.json`
- `package.json`
- `photos/KOT-Print.png`
- `photos/POS.png`
- `photos/dashboard.png`
- `photos/login-pin.png`
- `photos/login.png`
- `photos/manage-inventory-log-waste.png`
- `photos/manage-inventory-receive.png`
- `photos/manage-inventory-see-history.png`
- `photos/manage-inventory.png`
- `photos/manage-menu-add-new-category.png`
- `photos/manage-menu-add-new-item.png`
- `photos/manage-menu-addons-1.png`
- `photos/manage-menu-addons.png`
- `photos/manage-menu-ingredients.png`
- `photos/manage-menu-item-status.png`
- `photos/manage-menu-items.png`
- `photos/manage-staff-add-or-update.png`
- `photos/manage-staff-set-login-pin.png`
- `photos/manage-table-add.png`
- `photos/manage-table-share.png`
- `photos/manage-tables.png`
- `photos/mange-staff.png`
- `photos/orders.png`
- `photos/pos-order-with variations.png`
- `postcss.config.mjs`
- `prisma.config.ts`
- `prisma/schema.prisma`
- `prisma/seed.ts`
- `public/file.svg`
- `public/globe.svg`
- `public/next.svg`

## Entry points & shape

- Top-level entries: .env.example, .github, .gitignore, .plan, AGENTS.md, CLAUDE.md, LICENSE, MEMORY.md, README.md, components.json, eslint.config.mjs, next.config.ts, package-lock.json, package.json, photos, postcss.config.mjs, prisma, prisma.config.ts, public, scripts
- Languages (GitHub): TypeScript, CSS, JavaScript
- Detected entry files: see layout above
- npm scripts (package.json): dev, build, start, lint, test, test:watch, postinstall, db:generate, db:migrate, db:deploy, db:studio, db:seed

## Where to look next

- Repo root README for the project's own narrative/history.
- Manifests named in getting-started.md for exact dependencies/commands.
