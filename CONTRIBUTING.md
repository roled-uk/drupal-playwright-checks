# Contributing

Use Node.js 22.12 or later in the Node 22 release line, matching CI and the locked dependencies. From a checkout, install dependencies and run the browser-free checks:

```sh
npm ci
npm run test:unit
BASE_URL=https://example.com CHECKS_CONFIG=checks.config.example.json npx playwright test --list
```

CI runs these checks on each pull request and push to `master`. Listing loads every spec and parses the example configuration; it does not run site checks or require a browser download.

For site checks, install Chromium:

```sh
npx playwright install chromium
```

Copy `checks.config.example.json` to `checks.config.json` and adjust the anonymous paths and limits. Set `BASE_URL` to a site you own or are authorised to test, then run:

```sh
npm test
npx playwright show-report
```

See the [README](README.md) for configuration and PowerShell examples. Keep real site details and generated reports out of pull requests.

Follow the existing JavaScript style: ES modules in `.mjs` files, two-space indentation, single quotes and semicolons. Use UK spelling. Keep pure helper tests in `test/` using `node:test` and browser or request specs in `tests/` using Playwright Test. Cover changed behaviour at the lowest suitable layer.

Keep pull requests small, run the relevant checks, and describe what changed, why and how it was tested. Report vulnerabilities through the [security policy](SECURITY.md).
