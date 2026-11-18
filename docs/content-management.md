# Content management

The ten fixed section IDs are home, campus, why-sra, academics, student-life, care, vision, school-day, admission-enquiry and contact. Editors cannot change application layout or execute HTML.

Section schemas cover eyebrow, heading, copy, image path, alt text, button label and destination with length limits. Publication and audit writes share a transaction. Invalid input leaves the prior value intact. Restoring a revision creates a draft; publication remains explicit.

Public reads use current published data without cross-domain invalidation hooks. During a storage outage the bundled confirmed snapshot is used; the latest database-only changes are not guaranteed available.

FAQs are categorized/ordered. Published academic, activity and gallery resources appear within matching homepage sections; announcements appear beside enquiries. Enabled class records control enquiries for the current academic year and support grades through 12.

School-day ordering and intermediate steps are validated against official hours. Display hours derive from arrival and dismissal; these settings override schedule endpoints. Lunch text must retain compulsory and separately charged wording. Contacts remain hidden until marked verified. Learning stages, activity categories, care services, Why SRA features, academic approaches, facilities, vision milestones and core values support structured item editing. Matching dedicated pages read these published lists.

Save a draft, then choose **Preview saved draft in full layout**. A separate, authenticated admin tab renders the actual public homepage components and responsive styles with the selected section's latest saved revision. Other sections retain their published content. The preview is noindex/no-store, does not publish changes, and disables navigation and enquiry submission. Return to the editor to publish. Unsaved edits are not included. `scripts/sync-preview-assets.mjs` copies only optimized campus assets into the admin build for this preview; original reference material is never copied.
