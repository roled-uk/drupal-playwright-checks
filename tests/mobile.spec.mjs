import { test, expect } from '@playwright/test';
import { loadConfig } from '../src/config.mjs';

const config = loadConfig();
test.use({ viewport: { width: config.mobileWidth, height: 844 } });
for (const path of config.pages) {
  test(`no horizontal overflow at ${config.mobileWidth}px: ${path}`, async ({ page }) => {
    await page.goto(path);
    const { width, viewport } = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: innerWidth }));
    expect(width, `${path}: document width ${width}, viewport ${viewport}`).toBeLessThanOrEqual(viewport + 1);
  });
}
