> **18 November update:** The owner changed deployment to one **sra-web** project and one **Atishridwik/srainstitutions** repository. The connected backend is Convex with separate school tables and centralized Better Auth account approval. See [current setup](single-project-setup.md). Earlier SQL/separate-deployment descriptions below are retained as historical or optional-adapter documentation.

# Known limitations and release gates

This repository is a working local website and administration platform. It is not yet a signed-off production release against every item in the master specification.

## Visuals

The owner's 17 November instruction supersedes slide-sized compositions: public sections now span the viewport, typography is larger, the footer is full width, and school-day cards follow document flow. Reference colors, heading treatment, architecture and section sequence are retained. Overlay differences are therefore expected; no pixel-equality claim is made. The original square logo is preserved, rather than rearranged to match the unavailable horizontal reference artwork.

Campus originals are 1672×941. Activity/classroom pictures are limited-resolution photo-only crops from the supplied designs and are labelled illustrative. Higher-resolution originals, actual facility photos and separate sports-ground photos are still needed. No native 4K quality is claimed. Font families are licensed approximations, not verified original fonts. No approved sports-section reference was supplied.

## Functionality still requiring completion or extension

- CMS edits the ten sections' principal fields, learning stages, activity categories, care services, Why SRA features, academic approaches, facilities, vision milestones and core values. Footer structure, fixed factual callouts and some dedicated-page descriptions remain bundled in source. Saved drafts now have an authenticated full public-layout preview; it previews one edited section at a time.
- Media supports image upload, re-encoding, captions, alt text, ordering and publication. Video ingestion, focal-point controls and verified-unused binary deletion are not implemented. Archiving media metadata does not remove its stored binary.
- Marketing reports lead source/class/status, enquiry outcomes, up to 100 campaigns and the latest 90 dates with enquiries in Asia/Kolkata. Consent-controlled analytics event delivery and advertising conversion adapters still require implementation and configured identifiers; none are silently enabled. UTM attribution currently uses parameters present on the enquiry page; cross-page attribution continuity is not implemented.
- Some secondary admin directories return at most 100 records. Enquiries use server pagination of 25 records. CSV respects the current search and filters but exports only the current page; bulk export is not implemented. Date/source/assignee/class/status filters and date sorting are exposed in the interface; assignment filtering currently takes a staff ID.
- Follow-ups and appointments persist their current state and administrative audit actions. Full before/after revision histories, reminder delivery, scheduled announcements and a dedicated retention/purge process remain to be added.
- Class/facility/activity content is represented by validated resource records rather than one separate SQL table for each conceptual entity in the specification. Role permissions are a server-enforced policy, not an editable permission-table system.
- Public fallback is the bundled validated snapshot. A database outage can temporarily revert newer database-only content to that snapshot; a durable externally published snapshot export is not implemented.

## Configuration and independent validation

The unified Vercel deployment and supplied Convex deployment are connected; Convex labels it development. The five subdomains are attached to sra-web, but GoDaddy DNS and per-host HTTPS verification remain pending. PostgreSQL and S3 are optional legacy adapters, not requirements for the current Convex architecture. Email service and analytics are unconfigured. Phone +91 98658 75567 remains provisional and is withheld from public contact actions. Official phone/WhatsApp/email/map/social details, final timetable and privacy/legal review require owner confirmation before launch.

Chromium automation is covered; Firefox/WebKit, screen-reader review, real-device testing, external structured-data validators, throttled Lighthouse and field performance measurements are not complete. Automated accessibility checks are useful evidence, not a WCAG certification. Independent security review and production restore rehearsal remain release gates.

Legacy environment files were already tracked in the repository. Their original contents are preserved in ignored `.cache/pre-international/environment`, and active files were sanitized. Git history was not rewritten. Previously committed authentication/email/provider credentials must be rotated by the relevant account owner. Never publish the backup, `.data`, `.cache` or full reference folders.
