> **18 November update:** The owner changed deployment to one **sra-web** project and one **Atishridwik/srainstitutions** repository. The connected backend is Convex with separate school tables and centralized Better Auth account approval. See [current setup](single-project-setup.md). Earlier SQL/separate-deployment descriptions below are retained as historical or optional-adapter documentation.

# Unified deployment verification — 18 November 2026

The unified portal production build passed locally and on Vercel. TypeScript passed across all five configurations; lint has 0 errors and 23 warnings. Unit tests: 17 passed. The latest completed dependency audit returned 0 vulnerabilities.

Connected Convex suites passed all 7 access checks and all 10 CRM/CMS checks, including pending-account denial, school isolation, immediate suspension, publication/restoration, media rejection and last-Super-Admin protection. See `dual-school/access-results.json` and `dual-school/cms-results.json`.

The final unified-host run checked all five routed applications at 320, 390, 768, 1440 and 1920px: 25 combinations, zero overflow and zero browser exceptions. Axe returned zero violations on both public homepages and all three login pages. Internal-route and spoofed-header access was denied. See `dual-school/unified-host-results.json` and its screenshots. Hosted authenticated smoke verification passed before promotion; `dual-school/project-status.json` records the READY production target in sra-web.

These are scoped checks, not an assertion that every master-spec acceptance criterion passed. The original separate SQL-mode report below remains historical evidence.

# Earlier verification report — 17 November 2026

## Executed checks

| Check | Actual result |
|---|---|
| `npm run build` | Public and admin production builds passed, Next.js 16.4.6 |
| `npm run typecheck` | Passed for both applications |
| `npm run lint` | Passed: 0 errors, 15 warnings (14 pre-optimized image elements and one intentional full-page preview exit) |
| `npm test` | 17 tests passed |
| `npm run test:e2e` | 5 Chromium browser scenarios passed, 32.4 seconds in the final run |
| `node scripts/disconnected-check.mjs` | Public HTML 200; enquiry API 503 without a success reference; unconfigured admin API 503 |
| `node scripts/visual-audit.mjs` | All 17 specified standard viewports had no horizontal overflow; no browser exceptions |
| `node scripts/admin-visual-diff.mjs` | Admin desktop/mobile overlays and difference images generated |
| `node scripts/layout-check.mjs` | All ten sections equal viewport width at 320, 390, 820, 1440, 1920, 2560 and 3840px; no overflow |
| `node scripts/quality-check-final.mjs` | Zero axe violations on public homepage and admin overview at 1440×900 and 390×844 |
| Last completed `npm audit --json` after compatible fixes | 0 known vulnerabilities, including development dependencies; subsequent final recheck stalled and was stopped |

The image warnings remain visible rather than suppressed: the site uses pre-generated local responsive WebP variants and ordinary image elements with dimensions. The preview exit intentionally performs a full document navigation to isolate public and admin styles. No TypeScript or security check was disabled to pass a build.

The final audit recheck produced no result in either restricted or approved network execution and was stopped. No dependency changes were made after the prior successful zero-vulnerability audit. Run a fresh registry audit before deployment; the interrupted recheck is not recorded as a pass.

## Workflow coverage

Unit tests exercise Indian phone normalization, transactional persistence, idempotency, duplicate handling, consent, markup rejection, server permissions/record ownership, request-size limits, persisted rate limits, chronological schedules, school-hours derivation, compulsory paid lunch validation, follow-up completion, consultation conflicts, CSV formula escaping and draft/publish preservation. The transaction regression covers the previously fixed SQLite nested-connection deadlock.

Browser scenarios exercise all public routes and ten sections, navigation, gallery/stage/activity/service/FAQ controls, a real persisted enquiry, CRM status/notes, rejected cross-origin and mass-assignment writes, CMS publication visible to the public API, archiving, logout, staff creation, read-only restrictions, blocked direct auth-admin endpoints, malicious and valid uploads, session revocation, authenticator enrollment, recovery-code login and invalid password-reset tokens. All records are explicitly fictional. Tests respect the real login limiter and retry a 429 response instead of disabling it.

The workflow suite used the public development preview and a production-built admin against local SQLite. The quality and disconnected checks used production builds. No PostgreSQL, external email delivery or S3 integration test has been claimed.

The final run also verifies campaign/date reporting, search/source filtering and matching CSV export, saved-draft rendering in all ten public-layout sections, loaded preview imagery, viewport-width hero, preview noindex headers, anonymous-preview rejection and draft/public isolation. Unit coverage includes campaign aggregation without lead identities and validated IST date filtering. The preview screenshot is `visual-audit/admin/full-layout-draft-preview.png`.

## Local performance observations

Measured in installed Chrome, local production public build on port 3005, without network/CPU throttling:

| Viewport | LCP | CLS | Transferred resources at observation |
|---|---:|---:|---:|
| 1440×900 | 648 ms | 0.00108 | 692,057 bytes |
| 390×844 | 164 ms | 0.00036 | 342,221 bytes |

See `quality-results.json`. These are a single local lab run, not Lighthouse scores, field Core Web Vitals, an INP measurement or a production speed guarantee. CDN/network/mobile-device measurement remains required after deployment.

## Visual evidence and limitations

`visual-audit/results.json` contains 20 reference comparisons: 9 public desktop, 9 public mobile and 2 admin. The sports section has no supplied approved reference; the rejected two-institution section is intentionally absent. Every implemented section has an actual screenshot. Overlay/difference PNGs are in `visual-audit/comparison`.

Mean absolute RGB channel differences on a 0–255 scale range from 29.05–71.45 for public desktop and 47.80–79.86 for public mobile; admin differences are 9.25 desktop and 16.19 mobile. These are differences, not similarity percentages. They include different photo framing, original-square-logo use, corrected facts, real records, and the owner's newly requested full-width/natural-scroll composition. They do not establish pixel equality or visual sign-off. Mobile reference rasters are compared against a 392×697 logical viewport scaled to raster size; physical raster size is not treated as a phone CSS viewport.

See `visual-audit/layout-revision` for the specific full-width revision, desktop/mobile screenshots and bounding-box measurements. Accessibility automation covers the stated pages only; it is not a manual screen-reader audit or a complete WCAG conformance claim. Firefox/WebKit, external schema validators, legal review and live-service tests remain open.

## Reproduction

Initialize with `node scripts/local.mjs init`; run `node scripts/local.mjs web` and `node scripts/local.mjs admin --production` after building. The browser suite uses installed Google Chrome. For the quality script, start the public production build on port 3005 with production mode and no database; its public rendering uses the bundled snapshot. The disconnected script starts temporary ports 3003/3004 and closes its own processes. Do not run these fictional-data tests against a live school database.
