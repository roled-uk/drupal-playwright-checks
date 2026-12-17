# Changelog

All notable changes to this project are documented here, following the Keep a Changelog format.

## [1.0.0] - 2026-12-17

### Added

- Anonymous public-page checks for HTTP status, titles, language and uncaught page errors, with H1 warnings.
- Access checks for private paths and Drupal checks for exposed internal files, installation forms, PHP source and registration server errors.
- Axe accessibility checks with configurable impacts and disabled rules, plus attached violation summaries.
- Bounded same-origin link checks that exclude logout links and warn on access-controlled responses.
- SEO checks for descriptions, front-page canonical and Open Graph tags, robots.txt and an XML sitemap.
- Mobile viewport checks for horizontal overflow at a configurable width.
- Validated JSON configuration with defaults, nested overrides and an example file, plus browser-free configuration and link unit tests.
- Terminal and HTML reports with warnings and attachments, and CI for unit tests and spec loading.

[1.0.0]: https://github.com/roled-uk/drupal-playwright-checks/releases/tag/v1.0.0
