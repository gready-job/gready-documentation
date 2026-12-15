# Public documentation repository

The package is published separately from the product source repository: https://github.com/gready-job/gready-documentation. It contains only prepared documentation, logos, the public-statistics script, public-count history, and the daily workflow.

## Maintaining the repository

1. Review document changes and links before merging.
2. Do not copy Gready.io product source files into this repository.
3. The automatic workflow uses only public APIs and sitemaps. Until the aggregate endpoint is published in Production, the full Production snapshot remains dated.
4. Do not add Production database access, personal tokens, Replit secrets, or private APIs to the workflow.
5. Use the description and topics from [GitHub metadata](GITHUB-METADATA.en.md).

## Important

- The repository’s root `llms.txt` indexes its documentation but is not served from `gready.io`.
- The API change for safe aggregate counts is prepared separately and is not available in Production until the app is published.
- The public repository is not an automatically synchronized copy of the official website; verify current terms and prices on Gready.io.
- The public workflow uses only a GitHub Actions-generated token with minimal write access to this repository; no long-lived or user-provided secrets were added.
