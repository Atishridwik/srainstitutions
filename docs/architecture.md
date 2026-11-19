> **18 November update:** The owner changed deployment to one **sra-web** project and one **Atishridwik/srainstitutions** repository. The connected backend is Convex with separate school tables and centralized Better Auth account approval. See [current setup](single-project-setup.md). Earlier SQL/separate-deployment descriptions below are retained as historical or optional-adapter documentation.

# Architecture

The public and admin applications are separate Next.js 16 App Router builds. Public deployments never mount admin endpoints. Host-only Better Auth cookies isolate administration. Shared code is in `packages/platform/src`.

`content.ts` supplies bundled confirmed fallback content. `validation.ts` defines strict schemas and permission rules. `service.ts` owns business transactions, record ownership, CRUD, publication and audit writes. `db.ts` supplies Kysely PostgreSQL and explicit-demo SQLite adapters. `auth.ts` configures Better Auth. `media.ts` validates/re-encodes images and stores them locally or in S3.

Public pages render on the server. Per-response CSP nonces require dynamic rendering; fonts/images/CSS remain CDN-cacheable. Published data is read per request; a database outage falls back to bundled content, not necessarily the latest database-only edits.

Admin `/preview/[section]` authenticates website access and renders the actual public homepage components with the latest saved section revision. It remains on the admin host with noindex/no-store headers. Navigation/submission are disabled in preview, and the return action loads a fresh admin document to isolate styles. Build preparation copies only optimized public campus images, not references or private records.

Physical tables: enquiries, notes, history, resources, revisions, published, staff, audit and limits, plus Better Auth user/account/session/verification/rate-limit/two-factor tables. Classes, FAQs, academic content, activities, announcements, gallery items, follow-ups and visits currently use discriminated `resources` records with validated JSON payloads and relational staff/enquiry references. These are conceptual entities, not separate normalized physical tables for every item in the master specification.

Nested transaction queries must use the active transaction. A regression test covers the SQLite single-connection deadlock found and fixed during verification. PostgreSQL enquiry creation serializes the same mobile/class using a transaction-scoped advisory lock; idempotency keys also have a unique constraint.
