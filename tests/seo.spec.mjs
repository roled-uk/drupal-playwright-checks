import { test, expect } from '@playwright/test';
import { loadConfig } from '../src/config.mjs';

for (const path of loadConfig().pages) {
  test(`meta description: ${path}`, async ({ page }) => {
    await page.goto(path);
    const descriptions = await page.locator('meta[name="description"]').evaluateAll(tags => tags.map(tag => tag.content.trim()));
    if (!descriptions.some(Boolean)) test.info().annotations.push({ type: 'warning', description: `${path}: missing or empty meta description.` });
  });
}

test('front page has canonical URL and Open Graph title', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('link[rel~="canonical"]').first()).toHaveAttribute('href', /\S/);
  await expect(page.locator('meta[property="og:title"]').first()).toHaveAttribute('content', /\S/);
});

test('robots.txt is available', async ({ request }) => {
  expect((await request.get('/robots.txt')).status()).toBe(200);
});

test('XML sitemap is available', async ({ request }) => {
  const response = await request.get('/sitemap.xml');
  expect(response.status()).toBe(200);
  expect(await response.text()).toMatch(/<(?:urlset|sitemapindex)\b/);
});
