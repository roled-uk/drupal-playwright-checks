import { test, expect } from '@playwright/test';

for (const path of ['/core/CHANGELOG.txt', '/core/composer.json', '/vendor/', '/composer.json']) {
  test(`Drupal internal file is closed: ${path}`, async ({ request }) => {
    const response = await request.get(path);
    expect([403, 404], `${path} must return 403 or 404`).toContain(response.status());
  });
}

test('Drupal installer does not offer an installation form', async ({ request }) => {
  const response = await request.get('/core/install.php');
  expect(await response.text()).not.toMatch(/<form\b[^>]*(?:id|data-drupal-selector)\s*=\s*["'][^"']*install/i);
});

test('Drupal settings do not expose PHP source', async ({ request }) => {
  const response = await request.get('/sites/default/settings.php');
  expect(await response.text()).not.toMatch(/<\?(?:php\b|=)/i);
});

test('Drupal registration does not return a server error', async ({ request }) => {
  const response = await request.get('/user/register');
  expect(response.status()).toBeLessThan(500);
});
