# drupal-playwright-checks

[![CI](https://github.com/roled-uk/drupal-playwright-checks/actions/workflows/ci.yml/badge.svg)](https://github.com/roled-uk/drupal-playwright-checks/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/Licence-MIT-blue.svg)](LICENSE)

A small, anonymous Playwright Test kit for Drupal sites. It checks common regressions before a release:

- Public pages return 200, have a title and language, and produce no uncaught page errors. Missing or multiple H1s produce warnings.
- Private paths deny anonymous access. Drupal internal files stay closed, the installer offers no installation form, settings expose no PHP source, and registration avoids server errors.
- Axe reports configured accessibility impacts (critical and serious by default), with a violations summary attached to the report.
- Same-origin links avoid HTTP errors; SEO checks cover descriptions, front-page canonical and Open Graph tags, robots.txt and an XML sitemap.
- Pages fit a mobile viewport without horizontal overflow.

Requests use GET and browser page loads; the kit never submits forms or signs in. Only run it against sites you own or are allowed to test. Use anonymous public paths and exclude any site-specific links that perform actions through GET.

## Quick start

Requires Node.js 20 or later. From a checkout with its dependency lockfile:

```sh
npm ci
npx playwright install chromium
BASE_URL=https://example.com npx playwright test
```

PowerShell:

```powershell
npm ci
npx playwright install chromium
$env:BASE_URL = 'https://example.com'
npx playwright test
```

`BASE_URL` is required and must be an absolute HTTP(S) URL without credentials. Use the site's web-root URL. The kit uses Chromium, two workers and no retries. HTTPS certificate errors are ignored to support local development certificates; these checks therefore do not validate TLS certificates.

## Configuration

Without a config file, built-in defaults check `/` and `/user/login`, and deny `/admin`, `/admin/config`, `/node/add` and `/admin/people`.

Copy `checks.config.example.json` to `checks.config.json` in the repository root and edit it. Alternatively set `CHECKS_CONFIG` to a JSON file path (relative paths resolve from the working directory). An explicitly selected missing file is an error.

All options are optional. Arrays replace defaults; nested `axe` and `links` objects merge with defaults:

```json
{
  "pages": ["/", "/user/login", "/about"],
  "axe": { "impacts": ["critical", "serious"], "disableRules": [] },
  "links": { "maxPages": 20, "maxLinks": 100 },
  "mobileWidth": 390
}
```

`deniedPaths` accepts site-relative paths, as does `pages`. Access passes on 403, 404 or a redirect ending at `/user/login`. Link checks sample the first `maxPages` configured pages and first `maxLinks` unique same-origin links; they skip fragments, non-HTTP schemes and `/user/logout`. They do not crawl further. Links that answer 401 or 403 are access-controlled rather than broken, so they appear as warnings. Limits and viewport width must be positive integers.

## What a fresh Drupal install shows

Run against a brand-new Drupal 11 site (Standard profile, Olivero), the kit typically reports three things worth fixing before launch:

- `/core/CHANGELOG.txt` is public and reveals the exact core version. Deny core's text files in `.htaccess`.
- `/sitemap.xml` is missing until the sitemap module first generates it, usually at the first cron run.
- Olivero's empty "no front page content" page fails axe's `link-in-text-block` rule. It goes away once the site has a real front page.

## Results and CI

The terminal lists results. Run `npx playwright show-report` to open `playwright-report/`; inspect annotations for H1 and description warnings and attachments for axe findings. Browser output goes to `test-results/`.

In CI, install the locked dependencies and Chromium (including browser system dependencies where needed), set `BASE_URL` to an authorised test site, and run `npm test`. Retain `playwright-report/` and `test-results/` as job artefacts. Pure configuration and link unit tests run separately with `npm run test:unit`, without browsers or network.

These are anonymous checks, not a security audit. Axe finds only some accessibility issues; manual testing remains necessary. Link sampling, viewport overflow and SEO tag presence cannot establish overall site quality. The sitemap check requires a sitemap provider, and Open Graph tags require suitable metadata configuration.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, checks and pull request guidance.

## Security

Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).
