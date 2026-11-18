# Reference audit — SRA International School

Inputs are preserved at the owner-supplied E: directory. Existing application work was backed up to `.cache/pre-international` before replacing its unrelated identity. High-resolution PDF page renders and individual contact sheets are in `docs/visual-audit/reference` (11 pages per PDF). Individual PNGs take precedence. The desktop and mobile PDF sequence matches the individual image sequence; no supplied version has an explicit approval date beyond this prompt.

| Individual filename / PDF page | Layout | Section and components | Assets and corrections |
|---|---|---|---|
| 1.png / 1 | Desktop + mobile | Hero, campus background, white/gold serif heading, transparent navigation, glass information strip; mobile headline above building and wrapped facts | Enhanced front render available. Planned CBSE wording, application in progress, 30 students; remove fake video action. |
| 2.png / 2 | Desktop + mobile | Rounded architecture gallery, heading upper left, acreage column right, bottom arrow controls; mobile tall image composition | Front, side and aerial originals available. Distinguish separate sports grounds. |
| 3.png / 3 | Desktop + mobile | Why SRA: curved classroom image left, five icon rows right; mobile photograph above rows | Original classroom photo missing. Photo-only crop from image 4; illustrative label required. Do not claim staff qualifications. |
| 4.png / 4 | Desktop + mobile | Academic photograph, serif title, navy horizontal stage panel, six academic icons; mobile stacked title/photo/stages and 3-column icons | Photo crop available at existing resolution. Planned curriculum; no affiliation claim. |
| 5.png / 5 | Desktop + mobile | **School day**, curved journey and illustrated photo cards around central student | Map to final section 08, not sports. Correct final 1:15 PM to 3:15 PM; add afternoon learning. Lunch compulsory and paid. Photo-only crops are limited resolution. |
| 6.png / 6 | Desktop + mobile | Care directory with cyan active left row and image/details right; mobile image before service rows | Reference shows optional lunch and 4:30 PM: correct both. Campus front render is available; specific medical/water photographs missing. |
| 7.png / 7 | Desktop + mobile | Vision, copy and building split, three milestone timeline, values below | Campus originals available. Remove cross-institution narrative; Class 12 future only. |
| 8.png / 8 | Desktop + mobile | Rejected two-institution promotional journey | Do not implement. Replaced by school-day design from image 5. |
| 9.png / 9 | Desktop + mobile | Enquiry, left facts/building, right compact two-column form; mobile full-width stack | Make child/current-school optional; real storage, consent and errors. Correct 4:30 PM. |
| 10.png / 10 | Desktop + mobile | FAQ filters/accordion, light blue contact card, navy footer; mobile stack | Remove other-school footer links. Provisional phone withheld until verified. No supplied verified map URL. |
| admin panel.png (desktop has double space) / 11 | Desktop + mobile | White sidebar, grey workspace, four metrics, enquiries table, follow-ups and class breakdown. Mobile compact header, wrapped metrics and scrollable table | Sample counts must not appear in production. Official logo differs from reference lockup. |
| No supplied reference | Desktop + mobile | Sports & Beyond Academics — final section 05 | A photography-led layout using the established design language is an implementation default, not an approved pixel match. |

Desktop reference widths are 1648–1672 px, generally 928–941 px high; mobile references approximately 941×1672. Exact per-file dimensions are recorded in `reference/inventory.json`. Live layouts must scroll naturally instead of squeezing content into 9:16.

## Brand and asset findings

`LOGO.jpeg` is the original square, stacked 1060×1061 logo. The reference header uses a horizontal arrangement that is not supplied as original artwork. Preserve the square artwork intact, an intentional header difference. Front/side/aerial enhanced images are 1672×941: generate only downscaled variants, never claim native 4K. All are architectural visualizations of an under-construction campus. The aerial image does not prove the location of the separate sports grounds.

Body letterforms appear consistent with a geometric sans; heading letterforms with an editorial serif. Exact font files were not supplied. Use locally hosted Manrope and Playfair Display as documented approximations; Inter for administration. Starting tokens navy #102C50/#1B3B68, orange #EF592B, cyan #2CB9DC, neutral #F8F7F3. These are implementation tokens, not claims of exact font or pixel equality.

Photo crops must exclude UI, labels and icons; retain limited source resolution and mark illustrative. Missing originals: classroom, student portrait, activities, lunch, arrival, home time, actual operational facilities, verified map and sports-ground photography. CMS replacement is required when approved originals become available.

## Factual correction register

Across every route: 2027–28; Classes 1–7; maximum 30; planned CBSE curriculum and application in progress; 2.57-acre academic campus and separate 2.4-acre sports grounds; 8:30 AM–3:15 PM; compulsory separately charged lunch; enquiries rather than formal admissions; Class 12 future subject to approvals. No claims of operational services, results, alumni, awards or testimonials. Final intermediate schedule remains proposed and configurable.
