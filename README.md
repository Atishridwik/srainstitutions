# SRA schools — one application and deployment

One Vercel project, **sra-web**, and one GitHub repository, **Atishridwik/srainstitutions**. `apps/portal` routes both school websites, their separate admin portals and Super Admin by hostname. Shared Convex persistence and Better Auth username/password accounts include a pending-account approval workflow and school isolation. The original school UI source remains in `apps/web`, `apps/littlebuds` and `apps/admin`.

Start with [single-project setup and exact DNS records](docs/single-project-setup.md). `npm run build` builds the unified application. `node scripts/school-local.mjs international`, `international-admin`, `littlebuds`, `littlebuds-admin`, and `superadmin` run that same build on local test ports. The original SQL demo commands below remain optional development tools.

## Local development

Use Node.js 22.16+ and npm; tested on Node 26.7.0. Run `npm ci`, then:

```powershell
node scripts/local.mjs init
node scripts/local.mjs web
# Second terminal:
node scripts/local.mjs admin
```

Public: http://localhost:3001. Admin: http://localhost:3002. Use `node scripts/local.mjs credentials` locally to view generated demo credentials. Use fictional information only. SQLite data/media and generated credentials are in ignored `.data/`. Production never silently falls back to demo mode.

```powershell
npm run typecheck
npm run lint
npm test
npm run build
# Both servers running:
npm run test:e2e
node scripts/visual-audit.mjs
```

Playwright uses installed Google Chrome. After building, use `node scripts/local.mjs web --production` and `admin --production` for production-style local demo servers.

## Legacy SQL configuration

Convex is the connected backend for both schools. PostgreSQL migrations and SQL account provisioning below apply only when deliberately selecting `DATA_BACKEND=sql`. See [single-project setup](docs/single-project-setup.md) for current production instructions and [known limitations](docs/known-limitations.md) for outstanding scope. Passing a build alone does not establish production readiness.

Original references remain untouched on E:. Visual evidence is under `docs/visual-audit`. Previous uncommitted application work is preserved locally in `.cache/pre-international`. Backups and reference screenshots are not public assets.
