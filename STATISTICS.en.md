---
title: "Gready statistics and methodology"
description: "Public Gready.io aggregate counts, metric definitions, update timing, and limits of the counting method."
lang: en
permalink: /en/statistics/
translation: /statistics/
---
# Gready.io public statistics

## Production aggregates

<!-- BEGIN AUTO-UPDATED PRODUCT COUNTS -->
- Latest Production snapshot: **Dec 30, 2026, 6:58 AM MSK**
- Active vacancies, total: **148,154**
- Open-catalog vacancies: **100,434**
- Prime vacancies: **47,720**
- Distinct company labels: **24,703**
- Source labels with active vacancies: **227**
<!-- END AUTO-UPDATED PRODUCT COUNTS -->

The counts include approved, active listings and exclude demos. The open/Prime split follows the catalog’s current visibility rules.

Company labels are distinct stored text labels; spelling variants and aliases are not merged, so the value is not a normalized company count. Source labels count distinct non-empty labels associated with active vacancies; they are not a normalized count of source organizations. Source names are not published.

## Public metrics updated daily

Open-catalog and sitemap counts update separately from the full Production snapshot above, so their values may reflect a later time.

<!-- BEGIN AUTO-UPDATED PUBLIC COUNTS -->
- Last statistics change: **2026-12-30**
- Active open-catalog vacancies from the public API: **100,434**
- Vacancy pages in the public sitemap: **100,434**
- Company pages in the public sitemap: **23,820**
- Other URLs in the public sitemap: **86**
<!-- END AUTO-UPDATED PUBLIC COUNTS -->

Sitemap counts measure indexable URLs. These methods differ: URL counts do not replace active catalog records, and company-page URLs do not equal distinct company labels in the database.

## Launch date and growth

Gready’s confirmed launch date is **27 October 2026**, as provided by the product owner.

No historical daily Production snapshots exist before **15 December 2026**. [`history/public-catalog.json`](https://raw.githubusercontent.com/gready-job/gready-documentation/main/history/public-catalog.json) tracks changes in open-catalog and sitemap counts; [`history/product-statistics.json`](https://raw.githubusercontent.com/gready-job/gready-documentation/main/history/product-statistics.json) tracks total, Prime, company, and source-label aggregates. GitHub Actions appends only when the corresponding numbers change.

The posting date can come from the original site and may not match the date a listing entered Gready. Therefore, vacancies whose posting date falls within a period must not be described as catalog additions. Net historical Production growth cannot be reconstructed without snapshots or a confirmed change log.

## Verifiable sources

- [Public aggregate API](https://gready.io/api/public-statistics) — published in Production; returns counts only, without vacancy rows or company/source names.
- [Public open-catalog API](https://gready.io/api/jobs?limit=1) — fallback count if the aggregate endpoint has not been published and returns 404.
- [Sitemap index](https://gready.io/sitemap.xml) and child sitemaps — indexable URL counts.
- Production system metrics — a read-only aggregate count using the published catalog’s rules; the private query and database access are not included in the public repository.

## Automatic updates

The `.github/workflows/update-public-statistics.yml` workflow runs daily at **06:17 Moscow time** and supports manual runs. The script:

1. Requests the aggregate endpoint. Only when it returns 404 does it use `GET /api/jobs?limit=1`, retaining the last complete Production snapshot.
2. Counts public sitemap entries after validating HTTPS, host, and child-sitemap paths.
3. Updates the relevant blocks and history only when numbers change.
4. Creates a commit only when files change.

The workflow was manually run successfully after the API was published; a repeat run confirmed that it does not create an unnecessary commit when counts are unchanged. It does not connect to the Production database or use candidate data, private APIs, or Replit secrets. To push changed files, GitHub Actions uses its automatically issued, short-lived `GITHUB_TOKEN` with only `contents: write`; it is not stored in the repository or sent to Gready.io.

To run locally:

```sh
node scripts/update-statistics.mjs
```

The script exits without file changes when all available public counts match the latest history entries.
