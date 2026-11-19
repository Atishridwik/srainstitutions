# Delivery report — unified SRA platform

## Current deployment

The owner's latest instruction is implemented as **one Vercel project, sra-web, and one GitHub repository, Atishridwik/srainstitutions**. The project builds apps/portal, which serves both school websites, both school administration portals and Super Admin by validated hostname. The earlier five projects are not required or recreated. The existing apex-to-www redirect remains.

Initial consolidated deployment dpl_EeC9BEo7mNj855GvPwqh9jDCu8DN built successfully, passed an authenticated hosted-page smoke check, and was promoted. Commit b0d00a6 then triggered the connected GitHub build, dpl_J7bB1DBTuTNdkVZf6Jc85a3jGAZS, which was confirmed READY in production and passed the same hosted smoke check on 19 November. GitHub reported the repository rename from sra to srainstitutions; Vercel recognized it automatically and the local remote now uses the canonical name. See dual-school/project-status.json for the verified connection, build settings and domains.

All five requested subdomains are attached to this project. **They are not yet live at their custom URLs**: authoritative DNS remains at GoDaddy and Vercel reports each name as misconfigured. Exact CNAME records are in [single-project-setup.md](single-project-setup.md). No external DNS modification or certificate issuance is claimed. Browser access to DNS settings could not be inspected reliably.

## Implemented functionality

- Genuine responsive public components for International and Little Buds, using supplied assets. International retains ten full-width sections and corrected school facts.
- Shared Convex connection to honorable-ladybug-976, with separate sraInternational and sraLittleBuds tables. Convex currently labels this deployment **development**.
- Better Auth unique username/password registration, pending approval, login, host-only sessions, school-scoped Admin access, Super Admin access to both schools, role review and immediate suspension enforcement.
- International admissions CRM, notes, follow-ups, consultations, classes, content drafts/preview/publication/restoration, FAQ/resources, settings and audit events.
- Little Buds admissions CRM and image replacement/publication. Little Buds does not yet have all International-specific CMS fields.
- Enquiry success requires persistence. Validation, consent, idempotency, duplicate detection and persistent rate limiting protect submissions. Uploaded images are validated and re-encoded before Convex storage.

First owner username: sra_owner. Its generated credential is only in the ignored local .data/superadmin-account.json file, excluded from Git and deployments.

## Measured verification

| Check | Result |
|---|---|
| Unified production build | Passed locally and on Vercel |
| TypeScript | Passed across five application/backend configurations |
| ESLint | 0 errors, 23 visible warnings |
| Unit tests | 17 passed |
| Connected access suite | 7 checks passed: login, waitlist, approval, isolation/escalation denial, both schools' persistence, suspension |
| Connected CMS suite | 10 checks passed: drafts/preview, publish, restore, CRM notes, follow-up, consultation, upload, Little Buds image publication, malicious-upload rejection, last-Super-Admin protection |
| Unified host checks | Five correct pages; private-prefix and spoofed-header access denied |
| Responsive checks | 25 viewport/host combinations without horizontal overflow |
| Accessibility | 0 axe findings on both public homepages and all three login pages |
| Browser errors | 0 in the final unified-host run |
| Dependency audit | 0 known vulnerabilities in the last completed registry audit |
| Source credential scan | Private environment files and generated credentials excluded |

Machine-readable results and screenshots are in docs/dual-school. Earlier SQL-mode, disconnected-mode and reference comparison evidence is retained in [testing.md](testing.md). Connected suites use fictional records with cleanup. Automated accessibility checks are not WCAG certification.

## Visual fidelity and limits

The owner requested full-size web layouts instead of screenshot-sized compositions. Selectable text, real forms, interactions, full-width sections and natural scrolling are implemented. Reference colors, architecture and ordering remain. Historical overlays show differences; no 100% pixel-equality claim is made. Exact fonts and some original photography were unavailable. Original architectural images are 1672 × 941; native 4K quality is not claimed.

## Remaining configuration and scope

GoDaddy DNS and subsequent per-host HTTPS verification are immediate launch blockers. Verify official International contacts/map, final timetable, privacy text and indexing readiness. Public indexing remains disabled pending review. The supplied Convex deployment retains its development designation; configure a production deployment explicitly when ready.

Username-only account recovery via email is unconfigured; central privileged roles do not yet mandate TOTP. Advertising integrations, advanced media tools, retention automation, remaining CMS fields, large-data query optimization, Firefox/WebKit and independent security/performance review remain in [known-limitations.md](known-limitations.md). Previously committed legacy credentials require rotation; removing active environment files does not remove Git history.

The consolidation and tested connected workflows are delivered. This does not claim that every item in the original master specification has passed final production acceptance.
