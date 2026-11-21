# One project, one repository

The 18 November instruction replaces the earlier five-project deployment. The sole Vercel project is **sra-web** (`prj_F28mG1QoRJSdDxzIuFNLrBrGHUns`) in `atishridwiks-projects`. Its existing GitHub connection is **Atishridwik/srainstitutions**, production branch `master`. Root directory: `apps/portal`. Install: `npm ci --prefix ../..`. Build: `npm run build`.

| Host | Application |
|---|---|
| www.srainstitutions.in / srainstitutions.in | School selection page; apex redirect retained |
| sralittlebuds.srainstitutions.in | Little Buds public website |
| srainternational.srainstitutions.in | International public website |
| admin.sralittlebuds.srainstitutions.in | Little Buds administration |
| admin.srainternational.srainstitutions.in | International administration |
| superadmin.srainstitutions.in | Account approvals and school links |

`apps/portal` reuses the original components in `apps/web`, `apps/littlebuds`, and `apps/admin`. These source folders do not require separate hosting projects. Next.js route groups isolate layouts and CSS; a host allowlist selects the internal route tree. Direct access to internal route prefixes is denied, and incoming school/portal headers are overwritten. Convex independently enforces school authorization on every private query and mutation. Host routing is not the authentication boundary.

## Backend and accounts

Production serves both schools from `admired-mouse-332`. The Vercel settings `CONVEX_URL` and `CONVEX_SITE_URL` use the `.convex.cloud` and `.convex.site` endpoints for that deployment. `sraInternational` and `sraLittleBuds` hold their respective school records. Better Auth stores password hashes and sessions. `accountAccess` stores approval and role assignments, and `accessAudit` records changes. Cloudinary stores uploaded images. Convex stores upload ownership and publication metadata. Published image URLs can select from fixed Cloudinary delivery widths.

The initial production deployment contains the schema, indexes and functions. Previous enquiries, staff accounts, access roles and published content remain on `honorable-ladybug-976`. The public sites render bundled content when production has no publications. Vercel preview and `scripts/school-local.mjs` continue to use the development deployment. The ignored local app environment files can read production content and omit the production write secret.

Create account requires a unique, case-normalized username and a password of at least 8 characters. New accounts remain pending with no private access. Only an approved Super Admin can approve/reject/suspend accounts and choose Super Admin or the administrator of one school. The last active Super Admin cannot be removed. Super Admin credentials work on both school portals, with separate host-only login cookies. School administrators cannot promote themselves.

Production starts with an empty staff directory. An authorized operator can run `node scripts/bootstrap-superadmin.mjs <new_username>` to create the first owner. The new credential is saved in a production-specific file under the ignored `.data` directory. Sign in at `https://superadmin.srainstitutions.in` and approve newly registered staff for the appropriate school. Better Auth uses an internal `username@accounts.invalid` identifier. TOTP endpoints are available. The central role model currently permits accounts without MFA.

Approved and waitlisted staff can request recovery using **Forgot password?** from any SRA admin sign-in page. Usernames are case-insensitive. Unknown, rejected and suspended accounts create no request. In **Password resets**, a Super Admin verifies the requester's identity, selects **Approve and change password**, and assigns a replacement password. Saving a new password revokes the account's existing sessions and preserves its access status. Use a trusted private channel to deliver the replacement password. A different approved Super Admin must handle resets for a Super Admin account. Requests expire after seven days.

The **Suspend and remove** action permanently removes an account, its credentials, pending password reset and sessions after confirmation. The account audit event and school enquiries are retained. Existing suspended accounts can be removed individually under **Users**. The last active Super Admin is protected.

Both enquiry APIs require locality and confirm success after Convex commits. They enforce validation, consent, idempotency, duplicate detection, mobile and HMAC-protected IP rate limits. `ENQUIRY_GATEWAY_SECRET` must match in the Next.js project and Convex. The browser never receives it. Little Buds stores the request type with each record. Its **Enquiries** and **Campus Visits** views show and export their matching records, including previously stored visit requests.

## Local commands

```powershell
npm ci
npm run build
npm run typecheck
npm run lint
npm test
```

Run each command in a separate terminal for host-routing verification. These all run the **same portal build** on local test ports:

```powershell
node scripts/school-local.mjs international
node scripts/school-local.mjs international-admin
node scripts/school-local.mjs littlebuds
node scripts/school-local.mjs littlebuds-admin
node scripts/school-local.mjs superadmin
node scripts/test-school-access.mjs
node scripts/test-connected-cms.mjs
node scripts/verify-unified-hosts.mjs
```

The scripts use fictional test records. Use a dedicated testing deployment before rerunning them against a site with real admissions data. The original SQLite demo remains available with `node scripts/local.mjs init`; it explicitly sets `DATA_BACKEND=sql` and is separate from connected Convex mode.

## DNS still required at GoDaddy

Vercel reports authoritative nameservers `ns19.domaincontrol.com` / `ns20.domaincontrol.com`. Attaching a hostname in Vercel does not change those external DNS records. The following values were returned by Vercel for the actual project, not guessed:

| Type | Host/name in the srainstitutions.in zone | Target |
|---|---|---|
| CNAME | sralittlebuds | dc09bf0632712211.vercel-dns-017.com |
| CNAME | srainternational | dc09bf0632712211.vercel-dns-017.com |
| CNAME | admin.sralittlebuds | dc09bf0632712211.vercel-dns-017.com |
| CNAME | admin.srainternational | dc09bf0632712211.vercel-dns-017.com |
| CNAME | superadmin | dc09bf0632712211.vercel-dns-017.com |

Replace conflicting records for those exact hostnames only. Preserve unrelated apex/www, email, TXT and MX records. Recheck with `node scripts/school-hosting.mjs domains`; HTTPS on each hostname must be verified after propagation. Each nested admin name needs its own valid certificate; an apex wildcard is not assumed to cover it.

## Deploy and roll back

The Convex production configuration and deployment commands are:

```powershell
node scripts/configure-production-convex.mjs
npx convex deploy --typecheck enable
node scripts/school-hosting.mjs connect-production
node scripts/select-production-convex.mjs
```

`configure-production-convex.mjs` creates distinct server-side secrets in the ignored `.data/convex-production.env` file and sets them on `admired-mouse-332`. The hosting command updates the production environment on `sra-web`. A new Vercel production build applies those variables. Deploying the schema does not run a seed or import. The Vercel project retains its Cloudinary and indexing configuration.

`node scripts/school-hosting.mjs prepare` updates **only sra-web**. `dry` checks excluded files. `deploy` stages one production build without moving domains; `status` checks its actual build result; `promote` assigns the tested ready build. These commands use the existing authenticated Vercel CLI, not credentials committed to source. Keep development/preview origins explicitly restricted in Convex. Never enable `ALLOW_LOCAL_ROUTING` in Vercel.

The pre-consolidation production URL and project settings are retained privately in `.data/previous-sra-web.json`. To roll back, promote a known ready previous deployment with Vercel and restore its compatible project configuration. Do not run old five-project scripts. Historical JSON files/screenshots in `docs/dual-school` referring to deleted projects are historical evidence only; `hosting-projects.json` and `deployment-status.json` describe the current target.

The two school hosts are indexable and declare their own logos and canonical URLs. The three admin hosts remain excluded. International phone, WhatsApp, email and map links are shown when their settings have been verified and published.
