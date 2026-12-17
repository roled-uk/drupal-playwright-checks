import { test, expect } from '@playwright/test';
import { loadConfig } from '../src/config.mjs';
import { filterLinks } from '../src/links.mjs';

const config = loadConfig();
test('same-origin links return no HTTP errors', async ({ page, request }) => {
  const links = new Set();
  for (const path of config.pages.slice(0, config.links.maxPages)) {
    await page.goto(path);
    const hrefs = await page.locator('a[href]').evaluateAll(anchors => anchors.map(anchor => anchor.getAttribute('href')));
    for (const link of filterLinks(hrefs, page.url(), config.baseURL)) links.add(link);
  }
  const failures = [];
  for (const url of [...links].slice(0, config.links.maxLinks)) {
    try {
      const response = await request.get(url);
      const status = response.status();
      // 401 and 403 are access control, not broken links: note them only.
      if (status === 401 || status === 403) {
        test.info().annotations.push({ type: 'warning', description: `${url}: HTTP ${status} for anonymous visitors` });
      }
      else if (status >= 400) failures.push(`${url}: HTTP ${status}`);
      await response.dispose();
    } catch {
      failures.push(`${url}: request failed`);
    }
  }
  expect(failures, 'Broken same-origin links').toEqual([]);
});
