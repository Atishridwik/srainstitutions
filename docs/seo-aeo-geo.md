# SEO, AEO and GEO

## School-specific search setup

| Work | SRA International School | SRA Little Buds Academy |
| --- | --- | --- |
| SEO on the website | Canonical routes, sitemap, metadata, school entity, breadcrumbs, and accessible campus imagery on `srainternational.srainstitutions.in` | Independent homepage, programmes, admissions and contact pages with school-specific metadata and sitemap on `sralittlebuds.srainstitutions.in` |
| AEO on the website | Visible answers cover Classes 1–7, opening year, school hours, fees enquiries, and affiliation status | Parent FAQs, programme explanations, visit guidance and admissions steps are available in server-rendered HTML |
| GEO on the website | The school entity identifies the upcoming campus, confirmed location, and planned services using explicit wording | The preschool entity uses its own name, contact, address, website, and early-years offerings |
| Off-site SEO | Submitted `https://srainternational.srainstitutions.in/sitemap.xml` to the verified Search Console property and requested indexing for the homepage | Submitted `https://sralittlebuds.srainstitutions.in/sitemap.xml` separately and requested indexing for the homepage |
| Off-site AEO | Use confirmed admissions and affiliation answers wherever the school controls an official listing | Use the academy's own admissions and programme answers on its official listings |
| Off-site GEO | Link verified profiles to the International canonical host and use the confirmed address | Link verified profiles to the Little Buds canonical host and use its own address |

The two production-only flags `INDEXING_INTERNATIONAL` and `INDEXING_LITTLEBUDS` control crawl eligibility. Preview deployments, private routes, and the three admin hosts remain excluded. Search Console submissions can be monitored independently by host. External profile changes require access to those profiles and confirmed listing facts. Google Search and AI features use the same crawl, indexing, helpful content, and eligibility foundations.

Google Search Console displayed **Success** for both sitemap fetches on 19 November 2026 and acknowledged both homepage indexing requests. Google determines when pages enter its index. No external directory profile was modified.

Each school homepage links a stable 192 × 192 PNG favicon using the emblem from its official logo. The public `/favicon.ico` URL also serves the correct school's emblem, with sizes from 16 to 96 pixels. Canonicals, sitemap home URLs, site names and school entity IDs agree on each school's own subdomain. International describes the planned primary and middle school in Sulur in its homepage metadata and visible academic content. Little Buds retains its kindergarten metadata and early-years content.

The institutions directory uses its own neutral SRA icon. The apex and `www` allow crawling so Google can process the redirect and the directory's `noindex, follow` directive. This lets the obsolete Little Buds listing at the parent domain drop out after Google's next crawl. Private hosts and Vercel aliases remain excluded.

## Automatic search updates

When staff publish hero wording through Website Customisations, that school's homepage search description, social sharing description and WebPage structured data read its published copy. The school's name, canonical host, favicon and core search title stay stable. The homepage sitemap entry includes the actual publication time and leaves out the date when there is no CMS publication. Saving identical copy does not update the timestamp.

Under Enquiries, Search content priorities automatically groups the last 90 days of eligible records by the school's allowed classes or programmes. Invalid or duplicate records, archived records and groups below five are excluded. Staff can use the results to decide which eligibility and admissions answers to improve. These suggestions are private. Personal details, free-text answers, individual records and enquiry counts are kept out of public pages, sitemaps and structured data.

Public canonical origin: `https://srainternational.srainstitutions.in`. Public routes have distinct metadata, canonical URLs, one primary heading and server-rendered factual content. Homepage School/WebSite JSON-LD uses only the confirmed identity/address and planned opening/curriculum status. No ratings, coordinates, affiliation IDs or social profiles are fabricated.

Sitemaps contain public routes only. The shared fallback `INDEXING_ENABLED=false` defaults to noindex for staging. Admin always excludes indexing and separately enforces authentication.

Twenty HTML-rendered FAQ answers explain admissions, affiliation, facilities, lunch, hours and plans. Filtering enhances already-readable content. Clear current-versus-planned language supports accurate machine interpretation without ranking guarantees.

International sharing imagery uses the approved campus visualization. The three additional illustrative activity photographs were generated with the built-in ImageGen tool from prompts for guided classroom learning with counters, a robotics workbench, and a supervised football drill. The supplied original logo is rendered separately. The generated outputs are 1672 × 941 pixels, preserved at their native size in the optimized WebP files.
