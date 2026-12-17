import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { mergeConfig, loadConfig } from '../src/config.mjs';

const baseURL = 'https://example.com';
test('defaults and partial nested overrides are independent copies', () => {
  const defaults = mergeConfig(baseURL);
  assert.deepEqual(defaults, {
    baseURL: `${baseURL}/`, pages: ['/', '/user/login'],
    deniedPaths: ['/admin', '/admin/config', '/node/add', '/admin/people'],
    axe: { impacts: ['critical', 'serious'], disableRules: [] },
    links: { maxPages: 20, maxLinks: 100 }, mobileWidth: 390,
  });
  const overrides = { pages: ['/news'], deniedPaths: [], axe: { disableRules: ['region'] }, links: { maxLinks: 5 }, mobileWidth: 375 };
  const config = mergeConfig(baseURL, overrides);
  assert.deepEqual(config.pages, ['/news']);
  assert.deepEqual(config.deniedPaths, []);
  assert.deepEqual(config.axe, { impacts: ['critical', 'serious'], disableRules: ['region'] });
  assert.deepEqual(config.links, { maxPages: 20, maxLinks: 5 });
  assert.equal(config.mobileWidth, 375);
  config.axe.impacts.push('minor');
  config.pages.push('/other');
  assert.deepEqual(overrides.pages, ['/news']);
  assert.deepEqual(mergeConfig(baseURL), defaults);
});

test('invalid URLs and malformed overrides fail clearly', () => {
  for (const value of [undefined, '']) assert.throws(() => mergeConfig(value), /BASE_URL is required/);
  for (const value of ['example.com', 'file:///tmp/site']) assert.throws(() => mergeConfig(value), /BASE_URL/);
  for (const overrides of [null, [], { unknown: true }, { axe: null }, { links: [] },
    { pages: ['https://example.com'] }, { deniedPaths: ['//example.com'] }, { pages: ['/\\example.com'] },
    { axe: { impacts: ['severe'] } }, { axe: { disableRules: 'region' } }, { axe: { typo: [] } },
    { links: { maxPages: 0 } }, { links: { maxLinks: 1.5 } }, { mobileWidth: -1 }]) {
    assert.throws(() => mergeConfig(baseURL, overrides), /Checks configuration:/);
  }
});

test('loader selects default and explicit files, with actionable failures', () => {
  const env = { BASE_URL: baseURL };
  const missing = () => { throw Object.assign(new Error(), { code: 'ENOENT' }); };
  assert.deepEqual(loadConfig({ env, read: missing }), mergeConfig(baseURL));
  const config = loadConfig({ env: { ...env, CHECKS_CONFIG: 'custom.json' }, root: process.cwd(), read: (file, encoding) => {
    assert.equal(file, resolve('custom.json'));
    assert.equal(encoding, 'utf8');
    return '{"links":{"maxPages":2}}';
  } });
  assert.equal(config.links.maxPages, 2);
  assert.equal(config.links.maxLinks, 100);
  assert.throws(() => loadConfig({ env: { ...env, CHECKS_CONFIG: 'missing.json' }, read: missing }), /cannot read.*ENOENT/);
  assert.throws(() => loadConfig({ env, read: () => '{' }), /invalid JSON/);
  assert.throws(() => loadConfig({ env, read: () => { throw Object.assign(new Error(), { code: 'EACCES' }); } }), /cannot read.*EACCES/);
  assert.throws(() => loadConfig({ env: {}, read: () => assert.fail('must validate URL first') }), /BASE_URL is required/);
});
