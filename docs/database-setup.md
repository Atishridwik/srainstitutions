> **18 November update:** The owner changed deployment to one **sra-web** project and one **Atishridwik/srainstitutions** repository. The connected backend is Convex with separate school tables and centralized Better Auth account approval. See [current setup](single-project-setup.md). Earlier SQL/separate-deployment descriptions below are retained as historical or optional-adapter documentation.

# Database setup

## Local SQLite

`node scripts/local.mjs init` creates `.data/sra-demo.sqlite`, applies application and authentication migrations, seeds school FAQs/classes and provisions a generated local admin. No real families are seeded. Demo mode is explicit and must never be exposed publicly.

## PostgreSQL

Use maintained PostgreSQL with TLS and a database near the hosting region. Create separate migration and runtime identities through your provider. Set `DATABASE_URL` to the provider-issued pooled URL for both apps. For migration runs, set `DATABASE_URL` to the direct URL documented as `DIRECT_DATABASE_URL`.

The migration identity needs schema creation/alteration privileges. The runtime identity needs table SELECT/INSERT/UPDATE/DELETE and any generated sequence privileges, but no CREATE/ALTER/DROP. Restrict audit modification directly in database grants.

```powershell
# Securely supply DATABASE_URL, AUTH_SECRET and ADMIN_SITE_URL.
npm run db:migrate
# Supply ADMIN_EMAIL, ADMIN_NAME and a unique strong ADMIN_PASSWORD.
npm run db:admin
```

`scripts/database.ts` applies the `001_initial` migration through Kysely's Migrator in `packages/platform/src/db.ts`, then Better Auth’s generated migration plan. Kysely records migration versions and coordinates migration execution. Builds never migrate. Initial creation is idempotent for existing local tables; future alterations must be registered as new migration versions. No destructive down migration is supplied.

`db:seed` refuses production mode. Remove provisioning credentials after creating the account. Enable an authenticator at `/account`; privileged production access is blocked until MFA is enabled. Configure the verified email sender before testing recovery.

After migration, submit a labelled staging enquiry, verify its CRM reference, update its status, add a note and check history/audit records. Archive test data. Test disconnected behavior on a separate staging instance, not by interrupting a live service.

Enable encrypted backups and point-in-time recovery. Snapshot before migrations; rehearse restore into a separate database and verify enquiries, notes, revisions and auth before switching traffic. Application rollback and database restoration are separate decisions; preserve new enquiries.

The PostgreSQL adapter is implemented but no real PostgreSQL service has been connected or integration-tested here. Owner-provided connection configuration remains a release gate.
