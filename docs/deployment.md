> **18 November update:** The owner changed deployment to one **sra-web** project and one **Atishridwik/srainstitutions** repository. The connected backend is Convex with separate school tables and centralized Better Auth account approval. See [current setup](single-project-setup.md). Earlier SQL/separate-deployment descriptions below are retained as historical or optional-adapter documentation.

# Deployment

No public deployment or DNS change has been performed. Create two separate Vercel projects (or equivalent Node hosts) with root directories `apps/web` and `apps/admin`, access to shared workspace files, repository-level dependency installation and the Next.js preset. `npm run build` verifies both local builds.

Assign `srainternational.srainstitutions.in` only to public and `admin.srainternational.srainstitutions.in` only to admin, after owner authorization. Configure both origin variables exactly. Protect staging and leave indexing disabled there.

Both subdomains generally use provider-issued CNAME targets. Vercel assigns project-specific values; obtain exact CNAME/TXT records from Project Settings → Domains or `vercel domains inspect <hostname>` after assignment. The [official guide](https://vercel.com/docs/domains/working-with-domains/add-a-domain) documents this. No record values are invented; project assignment is pending.

Verify ownership, certificates and HTTPS redirects for both complete hostnames. A wildcard for `*.srainstitutions.in` does not cover the nested admin host. Set `HTTPS_VERIFIED=true` only after checking TLS. Enable indexing only on public production.

Configure PostgreSQL, a random AUTH_SECRET of at least 32 characters, verified email sender, S3/IAM and verified school contacts. Separate secrets by environment. Migrate with a migration identity; run the app with least privilege. Never deploy `.data`, `.cache`, reference PDFs or old environment files.

Staging checks: canonical hosts, TLS, headers, real enquiry persistence, sign-in/reset/MFA, record access, uploads, publication, admin exclusion and rollback. PostgreSQL/email/S3 require actual staging credentials. Adapters alone do not prove service connectivity.

Retain previous deployments and pre-migration backups. Roll back the application through hosting controls; assess schema compatibility before database rollback. Restore backups into a separate database for validation and protect enquiries received after the backup.
