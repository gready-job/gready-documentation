---
title: "Gready website recommendations"
description: "Verified recommendations for accessibility, search visibility, and publishing Gready.io public documentation."
lang: en
permalink: /en/site-recommendations/
translation: /site-recommendations/
---
# Gready.io GEO navigation status

Checked on 15 December 2026. This note records the Production state and changes prepared for the next website publish.

## Verified URLs

- `https://gready.io/llms.txt` returns **200** with `Content-Type: text/plain; charset=utf-8`; Production still serves the previous file.
- `https://gready.io/llms.en.txt` currently returns **404**. The updated Russian and English files will be available after the next website publish.
- The prepared Production routes generate statistics server-side from `GET /api/public-statistics`, without client-side JavaScript. They use `Cache-Control: public, max-age=60, stale-while-revalidate=60`; the API caches its aggregate separately.
- `robots.txt` allows site pages and the sitemap but excludes `/api/`. The guides do not link to the API; the server uses it only to retrieve aggregates.
- `/about`, `/prime`, `/public-offer`, `/privacy`, `/terms`, `/countries/russia`, `/specializations/igaming`, `/specializations/saas`, and `/blog` return **200**.
- Public documentation is available without sign-in: https://github.com/gready-job/gready-documentation

## Language-file coverage

The prepared files summarize Gready’s audience, geography and job categories, AI recruiter, free and Prime access, launch date, and service limitations. In Production, counters will be generated from the public aggregate API without republishing the site. GitHub documentation updates its snapshot from the same API through a daily workflow. Prices include their verification date and a link to the active public offer.

Availability checks did not confirm `https://docs.gready.io/`; `https://gready.io/llms-full.txt` returned **404**. Neither URL is included.

## Keeping the information accurate

- Update both language versions when product features, prices, or terms change.
- Verify every added URL belongs to the official site or public repository and works without sign-in.
- Do not publish private APIs, confidential vacancy sources, user data, or unsupported metrics.
- Keep `/api/` excluded from crawling and do not create duplicate pages solely for GEO.
