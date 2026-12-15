# Gready.io public statistics

**Production snapshot:** 15 December 2026, 14:52 Moscow time. These are aggregate catalog counts; no personal data or confidential source names are included.

## Catalog metrics

| Metric | Value | Method |
|---|---:|---|
| Active vacancies, total | **107,389** | Approved, active, non-demo catalog records |
| Open-catalog vacancies | **66,548** | Same set, excluding listings available only with Prime |
| Prime vacancies | **40,841** | Difference between the active catalog and its open portion |
| Distinct company labels in the active catalog | **16,242** | Exact names in active listings; spellings and aliases are not merged |
| Source labels represented by active vacancies | **184** | Distinct non-empty `source_name` values on active, approved listings |

These figures come from a read-only Production snapshot and follow the catalog’s rules: published, approved, active listings; demo entries are excluded. The Prime/open split follows the product’s current visibility rules. Confidential source names are not listed in this repository.

Company labels are not normalized legal entities and may include multiple spellings for one brand. The source count only means that a source has active listings; it is not a complete supplier list and does not guarantee that every listing remains open.

## Public metrics updated daily

<!-- BEGIN AUTO-UPDATED PUBLIC COUNTS -->
- Last statistics change: **2026-12-15**
- Active open-catalog vacancies from the public API: **66,551**
- Vacancy pages in the public sitemap: **66,554**
- Company pages in the public sitemap: **15,613**
- Other URLs in the public sitemap: **76**
<!-- END AUTO-UPDATED PUBLIC COUNTS -->

The open-catalog count comes from the `total` field of the public `GET https://gready.io/api/jobs?limit=1` endpoint. Sitemap counts measure indexable URLs. These methods differ: URL counts do not replace active catalog records, and company-page URLs do not equal distinct company labels in the database.

## Launch date and growth

No confirmed product launch date was found in public sources or available system metrics. We do not infer it from the first vacancy or account registration; neither establishes Gready’s launch date.

No historical daily Production snapshots exist before **15 December 2026**. The [`history/public-catalog.json`](history/public-catalog.json) file starts a safe history of the public open catalog on that date. GitHub Actions adds an entry only when a public metric changes. It does not show historical growth for the entire catalog or Prime.

The posting date can come from the original site and may not match the date a listing entered Gready. Therefore, vacancies whose posting date falls within a period must not be described as catalog additions. Net historical Production growth cannot be reconstructed without snapshots or a confirmed change log.

## Verifiable sources

- [Public open-catalog API](https://gready.io/api/jobs?limit=1) — the `total` field; no authentication is required.
- [Sitemap index](https://gready.io/sitemap.xml) and child sitemaps — indexable URL counts.
- Production system metrics — a read-only aggregate count using the published catalog’s rules; the private query and database access are not included in the public repository.

## Automatic updates

The `.github/workflows/update-public-statistics.yml` workflow runs daily at **06:17 Moscow time** and supports manual runs. The script:

1. Makes one GET request to the public API with `limit=1` and reads only its total count.
2. Counts public sitemap entries after validating HTTPS, host, and child-sitemap paths.
3. Updates this block and the JSON history only when a number changes.
4. Creates a commit only when files change.

The workflow does not connect to the Production database, use private APIs, candidate data, or Replit secrets. To push changed files, GitHub Actions uses its automatically issued, short-lived `GITHUB_TOKEN` with only `contents: write`; it is not stored in the repository or sent to Gready.io. Automation covers only the open catalog and sitemap. Prime vacancy, company-label, and source-label counts remain a dated snapshot; refreshing them daily would require a separately approved public aggregate Production endpoint, which was not created here.

To run locally:

```sh
node scripts/update-statistics.mjs
```

The script exits without file changes when all public counts match the latest history entry.
