# Gready.io GEO navigation status

Checked on 15 December 2026. This note records the Production state and changes prepared for the next website publish.

## Verified URLs

- `https://gready.io/llms.txt` returns **200** with `Content-Type: text/plain; charset=utf-8`. Its expanded Russian version is prepared in the workspace.
- `https://gready.io/llms.en.txt` is not published yet; the English version is prepared and will be available after the next website publish.
- `https://gready.io/robots.txt` allows site pages and the sitemap but excludes `/api/`. Keep that rule; the guides link to public documentation for current aggregate counts instead of the API.
- `/about`, `/prime`, `/public-offer`, `/privacy`, `/terms`, `/countries/russia`, `/specializations/igaming`, `/specializations/saas`, and `/blog` return **200**.
- Public documentation is available without sign-in: https://github.com/gready-job/gready-documentation

## Language-file coverage

The prepared files summarize Gready’s audience, geography and job categories, AI recruiter, free and Prime access, launch date, and service limitations. They link to frequently used official pages and matching public documentation in each language. Dynamic counts are linked to the maintained statistics document instead of being embedded. Prices include their verification date and a link to the active public offer.

## Keeping the information accurate

- Update both language versions when product features, prices, or terms change.
- Verify every added URL belongs to the official site or public repository and works without sign-in.
- Do not publish private APIs, confidential vacancy sources, user data, or unsupported metrics.
- Keep `/api/` excluded from crawling and do not create duplicate pages solely for GEO.
