import { test, expect } from '@playwright/test';
import { loadConfig } from '../src/config.mjs';

for (const path of loadConfig().pages) {
  test(`public page: ${path}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    expect((await page.title()).trim()).not.toBe('');
    expect((await page.locator('html').getAttribute('lang'))?.trim()).toBeTruthy();
    const headings = await page.locator('h1').count();
    if (headings !== 1) test.info().annotations.push({ type: 'warning', description: `${path}: found ${headings} h1 elements; expected one.` });
    expect(errors, 'Uncaught page errors').toEqual([]);
  });
}
