# Full-width layout revision — 17 November 2026

The owner reported that the interface felt like a PDF or pasted image and requested a full-size website. This revision removes the 1440px section limit and fixed school-day card coordinates. Sections/backgrounds/footer span the viewport; text remains in readable columns. Desktop headings, navigation, controls and body copy scale with available space. The header overlays the hero and becomes a solid navigation bar after scrolling. Mobile keeps natural document flow, larger readable text and single-column form fields. No whole reference screenshot is used as a page.

`results.json` records actual bounding boxes at 320, 390, 820, 1440, 1920, 2560 and 3840px widths. All ten primary sections equal the viewport width at these sizes; no horizontal overflow or browser exceptions were found. Desktop and mobile screenshots are stored beside this file, including full-page captures. The full responsive audit additionally covers all 17 requested standard viewport sizes.

This change intentionally departs from matching a presentation slide's fixed dimensions. The new owner instruction is the design authority for these differences. The photographic source-resolution limitations remain; full browser width does not turn a low-resolution crop into a native 4K photograph.
