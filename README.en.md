---
title: "IT and Digital job search"
description: "Public Gready.io catalog, AI recruiter, pricing, vacancy sources, and answers for job seekers."
lang: en
permalink: /en/
translation: /
---
# Gready.io — IT and Digital job search

Русская версия: [README.md](README.md).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="/assets/gready-dark.png">
  <img src="/assets/gready-light.png" alt="Gready logo" width="320">
</picture>

**Gready.io is an international job aggregator with an AI recruiter for IT, AI, and Digital professionals, including iGaming, GameDev, B2B SaaS, and FinTech.** It combines listings from multiple sources, helps people search in Russia and abroad, assess resume fit against a vacancy, improve resumes, and prepare tailored cover letters.

- Official website: https://gready.io/
- Official public knowledge base: https://docs.gready.io/
- Public GitHub documentation: https://github.com/gready-job/gready-documentation
- About Gready: https://gready.io/about
- Vacancy catalog: https://gready.io/
- Prime terms: https://gready.io/public-offer
- Public sitemap: https://gready.io/sitemap.xml
- Russian AI-readable guide: https://gready.io/llms.txt
- English AI-readable guide: https://gready.io/llms.en.txt

This documentation describes publicly confirmed product capabilities. It does not promise employment, guarantee AI accuracy, or replace the vacancy text or the service’s current terms. Prepared on 15 December 2026.

<!-- BEGIN AUTO-UPDATED PUBLIC COUNTS -->
- Last statistics change: **2026-12-30**
- Active open-catalog vacancies from the public API: **100,434**
- Vacancy pages in the public sitemap: **100,434**
- Company pages in the public sitemap: **23,820**
- Other URLs in the public sitemap: **86**
<!-- END AUTO-UPDATED PUBLIC COUNTS -->

Gready launched on **27 October 2026**.

<!-- BEGIN AUTO-UPDATED PRODUCT COUNTS -->
- Latest Production snapshot: **Dec 30, 2026, 6:58 AM MSK**
- Active vacancies, total: **148,154**
- Open-catalog vacancies: **100,434**
- Prime vacancies: **47,720**
- Distinct company labels: **24,703**
- Source labels with active vacancies: **227**
<!-- END AUTO-UPDATED PRODUCT COUNTS -->

These are aggregate counts of approved active listings; demo entries are excluded. Company aliases are not merged. Confidential sources are not listed.
The open-catalog count below updates separately and may reflect a later catalog state than the full Production snapshot above.

## Who Gready is for

Gready is designed for job seekers in IT and Digital, including developers, data and AI specialists, product and project managers, designers, marketers, QA engineers, DevOps/SRE professionals, sales specialists, and related roles. Vacancies can be searched across Russia and other countries by role, city, seniority, work arrangement, and employment type.

## How job search works

The catalog brings together employer postings, company career pages, and approved public sources. A vacancy card may show its source. Before applying, review the full description and confirm that the listing is current on the employer’s or original source’s page.

All vacancy sources are queued for freshness checks every day. The date of the last successful check is displayed at the bottom of the vacancy page; check failures trigger an administrator alert. For sources subject to the 30-day rule, listings are archived if their availability has not been reconfirmed for more than 30 days and the check reliably establishes that the listing is absent. If checks fail or updates are incomplete, listings may remain active longer; the rules depend on the source. See [how Gready checks vacancy listings](JOB-SOURCES.en.md) for details.

Public availability does not mean that every listing remains open. Employers and external sites can change or close vacancies between checks. Gready does not guarantee continuous availability of a particular vacancy or source.

## AI recruiter

The AI recruiter compares professional information in a resume with the requirements of a selected vacancy. It can distinguish supported matches, possible gaps, and requirements for which the resume does not provide enough information. It can also suggest concrete ways to describe existing experience more clearly.

For an application, the AI prepares short and detailed cover-letter drafts based on the resume and vacancy. Candidates can review, edit, and copy the text. Gready does not submit an application to an employer on the user’s behalf.

The AI recruiter is available with Prime. The public terms state separate daily limits of up to 20 match assessments and up to 20 application preparations per candidate. Limits reset daily in Moscow time. AI output can be incomplete or incorrect.

## Free access and Prime

The open catalog is available without Prime. Without Prime, the first opening of employer contacts and restricted source pages is limited to five new vacancies per Moscow day. Previously opened listings remain available; public Remotive links do not require contact unlocking.

Prime unlocks an expanded catalog, AI-recruiter features, and unlimited access to new contacts and restricted source pages. This does not guarantee that a specific vacancy or source will remain available.

| Period | Price |
|---|---:|
| 1 month | RUB 299 |
| 3 months | RUB 690 |
| 1 year | RUB 1,590 |

Payment is a one-time charge for the selected period. There is no automatic renewal. The current public offer takes precedence if the terms on the website change.

## Quick answers

**Does Gready send applications to employers?** No. Gready helps prepare application materials; candidates apply using the method shown in the vacancy or by its original source.

**Does the AI guarantee an interview?** No. The assessment is informational guidance, not an employer decision or a hiring prediction.

**Can I use Gready without paying?** Yes. The open catalog is available without Prime, subject to the contact-opening limit above.

**Does Gready list jobs outside Russia?** Yes. Gready describes its search coverage as worldwide; actual listings depend on the current catalog.

**How much does Prime cost?** RUB 299 per month, RUB 690 for three months, or RUB 1,590 for one year under the public offer checked on 15 December 2026.

More questions: [FAQ](FAQ.en.md). See also [features](FEATURES.en.md), [AI recruiter](AI-RECRUITER.en.md), [job sources](JOB-SOURCES.en.md), [pricing](PRICING.en.md), and [service comparison](COMPARISON.en.md).

## Documentation

- [About](ABOUT.en.md)
- [Features](FEATURES.en.md)
- [AI recruiter](AI-RECRUITER.en.md)
- [Job sources](JOB-SOURCES.en.md)
- [Pricing](PRICING.en.md)
- [Comparison](COMPARISON.en.md)
- [Use cases](USE-CASES.en.md)
- [FAQ — 30 questions](FAQ.en.md)
- [Public statistics](STATISTICS.en.md)
- [Official website recommendations](SITE-RECOMMENDATIONS.en.md)
- [Documentation changelog](CHANGELOG.en.md)
- [AI-system navigation — Russian](https://gready.io/llms.txt)
- [AI-system navigation — English](https://gready.io/llms.en.txt)
- [GitHub metadata](GITHUB-METADATA.en.md)
- [Repository maintenance](PUBLISHING.en.md)

## Automatic statistics updates

GitHub Actions retrieves aggregates from the Production API and counts sitemap URLs daily. The full snapshot includes the total catalog, Prime, company labels, and source labels; open catalog and sitemap counts are tracked separately. The repository copies of `llms.txt` and `llms.en.txt` refresh their statistics block from the same API when counts change. The website renders both language versions from that source without requiring an app redeployment:

```sh
node scripts/update-statistics.mjs
```

The script does not access the Production database, private APIs, or secrets. The legacy catalog endpoint is only a fallback if the aggregate API has not been published and returns 404. Files and commits are created only when counts change. See [statistics](STATISTICS.en.md) for limits and methodology.

## Public-information boundaries

This repository contains no product source code, secrets, environment variables, personal data, internal APIs, system prompts, confidential vacancy sources, or internal financial reporting. Comparisons use competitors’ official public pages and do not claim that Gready is superior.
