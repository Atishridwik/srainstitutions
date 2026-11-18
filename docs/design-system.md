# Design system

The 17 November owner instruction changes the layout target from fixed reference-slide proportions to a full-size website. Public sections have no 1440px cap; `--gutter` and `--section-space` define fluid spacing. Backgrounds and footer span the viewport, body text is 16px by default, headings scale with width, and mobile forms use one column. School-day cards use grid/document flow. Reference colors, serif/italic hierarchy and original artwork remain; see `visual-audit/layout-revision`.

Public tokens are centralized in `apps/web/src/app/styles.css`: navy #102C50, orange #EF592B, cyan #2CB9DC, divider #DCE3EC, 90px desktop/78px mobile header, 1440px maximum section width, mobile breakpoint 760px and tablet adjustments at 1100px. Focus rings, reduced motion and scroll offsets are shared.

Manrope and Playfair Display are locally bundled licensed approximations, not proven exact source fonts. Admin uses local Inter. The official square logo is intact; the unavailable horizontal source arrangement is not recreated.

Components cover navigation, headings, gallery, facts, tabs/service selection, FAQs, contact actions, forms, published items and administration fields/tables/status chips/dialogs. Text and controls are real HTML. Reference screenshots are never page backgrounds.

Campus WebP variants are 480/768/1080/1440/native width; the original 1672px limit is respected. Student/activity crops are limited-resolution illustrations. Crop coordinates and source sizes are recorded by `scripts/prepare-assets.mjs` in the asset manifest.
