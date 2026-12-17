import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { loadConfig } from '../src/config.mjs';

const config = loadConfig();
for (const path of config.pages) {
  test(`accessibility: ${path}`, async ({ page }, testInfo) => {
    await page.goto(path);
    const builder = new AxeBuilder({ page });
    if (config.axe.disableRules.length) builder.disableRules(config.axe.disableRules);
    const results = await builder.analyze();
    const summary = results.violations.map(({ id, impact, description, helpUrl, nodes }) => ({
      id, impact, description, helpUrl, targets: nodes.map(node => node.target),
    }));
    await testInfo.attach('axe-violations', { body: JSON.stringify(summary, null, 2), contentType: 'application/json' });
    const failures = summary.filter(violation => config.axe.impacts.includes(violation.impact));
    expect(failures, 'Axe violations at configured impacts (see attachment)').toEqual([]);
  });
}
