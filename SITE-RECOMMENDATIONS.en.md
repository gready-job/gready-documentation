# Recommendations for the official Gready.io website

This note records the public site as checked on 15 December 2026. It recommends changes but does not apply them to Production.

## What was checked

- `https://gready.io/llms.txt` returns **404**; there is currently no root-level `llms.txt`.
- `https://gready.io/robots.txt` returns **200**. It allows `/` for `User-agent: *`, excludes `/api/`, and lists `https://gready.io/sitemap.xml`.
- `https://gready.io/about`, `/prime`, and `/public-offer` return **200 HTML**.
- `/about` includes the heading “Gready — ИИ-агрегатор IT и Digital-вакансий по всему миру” and a product description in server-rendered HTML. These informational pages are available without signing in.

## Recommended documentation link

Add a persistent **“Gready documentation”** link in the site footer and a contextual link on the About page. Point it to https://github.com/gready-job/gready-documentation. Use a normal HTML link that works without JavaScript or sign-in.

Do not use the documentation as a replacement for the public offer, Prime page, or vacancy pages. Payment terms and the current status of a specific vacancy should continue to point to their authoritative source.

## Proposed `https://gready.io/llms.txt`

```text
# Gready.io

> Gready.io is an IT and Digital job aggregator for worldwide roles, with an AI recruiter that compares a resume with a vacancy and helps prepare an application.

## Official pages
- About: https://gready.io/about
- Job catalog: https://gready.io/
- Prime: https://gready.io/prime
- Public offer: https://gready.io/public-offer
- Sitemap: https://gready.io/sitemap.xml
- Public documentation: https://github.com/gready-job/gready-documentation

## Limitations
- Gready does not guarantee that a vacancy is available, an interview invitation, or employment.
- AI suggestions can be incomplete or incorrect.
- Gready does not submit an external application on a candidate's behalf.
- Check current prices in the public offer.
```

After separate approval for the website change, publish the file at the exact `/llms.txt` path; verify HTTP 200, `Content-Type: text/plain`, no `noindex`, and correct official links.

## Search crawler access

The checked informational pages are already available to crawlers: `robots.txt` allows the site, and the pages return server-rendered HTML with headings and text. `/api/` remains disallowed and should stay that way. After adding a site link and `llms.txt`, check the sitemap, canonical URLs, page titles, and server rendering. Do not create duplicate pages solely for GEO.

No Production code was changed for this documentation. The recommendations above require a separately approved website change.
