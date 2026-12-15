# Gready.io public statistics

## Production aggregates

<!-- BEGIN AUTO-UPDATED PRODUCT COUNTS -->
- Latest Production snapshot: **15 December 2026, 14:52 MSK**
- Active vacancies, total: **107,389**
- Open-catalog vacancies: **66,548**
- Prime vacancies: **40,841**
- Distinct company labels: **16,242**
- Source labels with active vacancies: **184**
<!-- END AUTO-UPDATED PRODUCT COUNTS -->

The counts include approved, active listings and exclude demos. The open/Prime split follows the catalog’s current visibility rules.

Company labels are not normalized legal entities; aliases are not merged. The source count means only that a label has active listings. Source names are not published.

## Public metrics updated daily

Open-catalog and sitemap counts update separately from the full Production snapshot above, so their values may reflect a later time.

<!-- BEGIN AUTO-UPDATED PUBLIC COUNTS -->
- Last statistics change: **2026-12-15**
- Active open-catalog vacancies from the public API: **66,614**
- Vacancy pages in the public sitemap: **66,614**
- Company pages in the public sitemap: **15,652**
- Other URLs in the public sitemap: **76**
<!-- END AUTO-UPDATED PUBLIC COUNTS -->

Sitemap counts measure indexable URLs. These methods differ: URL counts do not replace active catalog records, and company-page URLs do not equal distinct company labels in the database.

## Launch date and growth

Gready’s confirmed launch date is **27 October 2026**, as provided by the product owner.

No historical daily Production snapshots exist before **15 December 2026**. [`history/public-catalog.json`](history/public-catalog.json) tracks changes in open-catalog and sitemap counts; [`history/product-statistics.json`](history/product-statistics.json) tracks total, Prime, company, and source-label aggregates. GitHub Actions appends only when the corresponding numbers change.

The posting date can come from the original site and may not match the date a listing entered Gready. Therefore, vacancies whose posting date falls within a period must not be described as catalog additions. Net historical Production growth cannot be reconstructed without snapshots or a confirmed change log.

## Verifiable sources

- [Public aggregate API](https://gready.io/api/public-statistics) — after the endpoint is published, it returns counts only, without vacancy rows or company/source names.
- [Public open-catalog API](https://gready.io/api/jobs?limit=1) — fallback source until the aggregate endpoint is published.
- [Sitemap index](https://gready.io/sitemap.xml) and child sitemaps — indexable URL counts.
- Production system metrics — a read-only aggregate count using the published catalog’s rules; the private query and database access are not included in the public repository.

## Automatic updates

The `.github/workflows/update-public-statistics.yml` workflow runs daily at **06:17 Moscow time** and supports manual runs. The script:

1. Requests the aggregate endpoint. Until it is published in Production, it uses `GET /api/jobs?limit=1` and retains the last complete Production snapshot.
2. Counts public sitemap entries after validating HTTPS, host, and child-sitemap paths.
3. Updates the relevant blocks and history only when numbers change.
4. Creates a commit only when files change.

The workflow does not connect to the Production database or use candidate data, private APIs, or Replit secrets. To push changed files, GitHub Actions uses its automatically issued, short-lived `GITHUB_TOKEN` with only `contents: write`; it is not stored in the repository or sent to Gready.io. After the aggregate endpoint is published, one public response will supply open, Prime, company, and source-label counts.

To run locally:

```sh
node scripts/update-statistics.mjs
```

The script exits without file changes when all available public counts match the latest history entries.
