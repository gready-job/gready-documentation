---
title: "Gready documentation publishing"
description: "How public documentation, aggregate statistics, and AI-readable files are maintained in the Gready repository."
lang: en
permalink: /en/repository/maintenance/
translation: /repository/maintenance/
---
# Public documentation repository

The package is published separately from the product source repository: https://github.com/gready-job/gready-documentation. It contains only prepared documentation, logos, the public-statistics script, public-count history, and the daily workflow.

## Maintaining the repository

1. Review document changes and links before merging.
2. Do not copy Gready.io product source files into this repository.
3. The automatic workflow uses only public APIs and sitemaps. The aggregate endpoint is available in Production; daily statistics reads total catalog, Prime, company-name-label, and non-empty source-label counts from it. The same endpoint updates the statistics block in the GitHub copies of `llms.txt` and `llms.en.txt`.
4. Do not add Production database access, personal tokens, Replit secrets, or private APIs to the workflow.
5. Use the description and topics from [GitHub metadata](GITHUB-METADATA.en.md).

## Important

- The repository’s root `llms.txt` indexes its documentation but is not served from `gready.io`.
- The public `GET /api/public-statistics` endpoint is published and verified; it returns aggregates, not vacancy rows or company/source names. The website fetches these aggregates server-to-server for `llms.txt` and `llms.en.txt`; the API is not linked for crawlers because `/api/` is disallowed in `robots.txt`.
- The repository’s `llms.txt` and `llms.en.txt` are copies of the guides; the website files are updated separately and become live after the app is published.
- The public repository is not an automatically synchronized copy of the official website; verify current terms and prices on Gready.io.
- The public workflow uses only a GitHub Actions-generated token with minimal write access to this repository; no long-lived or user-provided secrets were added.
