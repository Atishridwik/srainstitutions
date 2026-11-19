> **18 November update:** The owner changed deployment to one **sra-web** project and one **Atishridwik/srainstitutions** repository. The connected backend is Convex with separate school tables and centralized Better Auth account approval. See [current setup](single-project-setup.md). Earlier SQL/separate-deployment descriptions below are retained as historical or optional-adapter documentation.

# Security

Better Auth implements password hashing, reset tokens, session expiry/revocation and authenticator checks. Cookies are host-only, HttpOnly, SameSite=Lax and Secure on HTTPS. Public registration is disabled. Privileged production access requires MFA. Unconfigured email delivery fails rather than claiming recovery mail was sent.

Management APIs authenticate and authorize server-side; admissions ownership is checked on records and linked tasks. Mutations validate the configured Origin. Strict schemas reject mass assignment and HTML. Kysely parameterizes queries. CSV exports escape formula-leading content. Personal enquiry data is excluded from URL attribution, browser storage and normal logs.

Saved-draft previews require website access on the admin host and never place authentication tokens in URLs. Forms explicitly use POST as their native method, avoiding query-string disclosure if JavaScript fails; normal interactive submission still uses validated JSON APIs.

Public/admin/upload rate limits use database-backed counters; Better Auth uses database-backed auth limits. Hosting must additionally constrain body sizes and abuse at the edge. Production never silently uses local demo data.

CSP uses per-response nonces, same-origin resources, no object embedding and frame-ancestors none. Production disallows unsafe-inline/unsafe-eval; development permits unsafe-eval for framework tooling. HSTS requires `HTTPS_VERIFIED=true`. Other headers include nosniff, restrictive permissions/referrer policy and private/no-store plus noindex for admin.

Uploads are capped at 12 MB and 40 million decoded pixels; only JPEG/PNG/WebP signatures are accepted. Images get UUID names, stripped metadata and WebP re-encoding without upscaling. SVG/executables are rejected. S3 uses encryption and the AWS default credential chain. Configure least-privilege bucket access; never upload private documents.

CRM changes, publishing, exports, staff changes, uploads, successful password/TOTP login, logout and failed sign-in attempts are audited without passwords or submitted credentials. Permanent retention processing, extended security monitoring and independent penetration testing remain release work. This is not a security certification.

Previously tracked legacy environment files were sanitized and preserved only in the ignored local backup. Existing Git history may still contain old credentials; rotate these through the relevant providers before launch. Do not deploy the backup directories.
