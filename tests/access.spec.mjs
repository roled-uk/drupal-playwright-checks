import { test, expect } from '@playwright/test';
import { loadConfig } from '../src/config.mjs';

const config = loadConfig();
for (const path of config.deniedPaths) {
  test(`anonymous access denied: ${path}`, async ({ request }) => {
    const response = await request.get(path);
    const finalURL = new URL(response.url());
    const originalURL = new URL(path, config.baseURL);
    const loginRedirect = finalURL.origin === originalURL.origin &&
      finalURL.pathname.replace(/\/$/, '') === '/user/login' && finalURL.href !== originalURL.href && response.status() === 200;
    expect([403, 404].includes(response.status()) || loginRedirect,
      `${path}: received ${response.status()} at ${finalURL.pathname}`).toBe(true);
  });
}
