import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const defaults = {
  pages: ['/', '/user/login'],
  deniedPaths: ['/admin', '/admin/config', '/node/add', '/admin/people'],
  axe: { impacts: ['critical', 'serious'], disableRules: [] },
  links: { maxPages: 20, maxLinks: 100 },
  mobileWidth: 390,
};
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const strings = value => Array.isArray(value) && value.every(item => typeof item === 'string' && item.trim());
const positiveInteger = value => Number.isInteger(value) && value > 0;
const invalid = message => { throw new Error(`Checks configuration: ${message}`); };

// Pure: callers supply the environment value and parsed overrides explicitly.
export function mergeConfig(baseURL, overrides = {}) {
  if (!baseURL?.trim()) invalid('BASE_URL is required (for example https://example.com).');
  let url;
  try { url = new URL(baseURL); } catch { invalid('BASE_URL must be an absolute HTTP(S) URL.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    invalid('BASE_URL must use HTTP(S) without credentials.');
  }
  if (!object(overrides)) invalid('the JSON root must be an object.');
  for (const key of Object.keys(overrides)) {
    if (!(key in defaults)) invalid(`unknown option "${key}".`);
  }
  for (const key of ['axe', 'links']) {
    if (key in overrides && !object(overrides[key])) invalid(`${key} must be an object.`);
    for (const nested of Object.keys(overrides[key] ?? {})) {
      if (!(nested in defaults[key])) invalid(`unknown option "${key}.${nested}".`);
    }
  }
  const config = {
    ...structuredClone(defaults), ...overrides,
    axe: { ...defaults.axe, ...overrides.axe },
    links: { ...defaults.links, ...overrides.links },
    baseURL: url.href,
  };
  for (const key of ['pages', 'deniedPaths']) {
    if (!strings(config[key]) || config[key].some(path => !path.startsWith('/') || path.startsWith('//') || path.includes('\\'))) {
      invalid(`${key} must be an array of site-relative paths starting with a single /.`);
    }
  }
  if (!strings(config.axe.impacts) || config.axe.impacts.some(impact => !['minor', 'moderate', 'serious', 'critical'].includes(impact))) {
    invalid('axe.impacts must contain only minor, moderate, serious or critical.');
  }
  if (!strings(config.axe.disableRules)) invalid('axe.disableRules must be an array of rule IDs.');
  for (const [key, value] of Object.entries(config.links)) {
    if (!positiveInteger(value)) invalid(`links.${key} must be a positive integer.`);
  }
  if (!positiveInteger(config.mobileWidth)) invalid('mobileWidth must be a positive integer.');
  return structuredClone(config);
}

// File access is isolated here; an injected reader keeps loader tests deterministic.
export function loadConfig({ env = process.env, root = process.cwd(), read = readFileSync } = {}) {
  mergeConfig(env.BASE_URL);
  const file = resolve(root, env.CHECKS_CONFIG || 'checks.config.json');
  let source;
  try { source = read(file, 'utf8'); } catch (error) {
    if (error.code === 'ENOENT' && !env.CHECKS_CONFIG) return mergeConfig(env.BASE_URL);
    invalid(`cannot read ${file} (${error.code || 'read failed'}).`);
  }
  let overrides;
  try { overrides = JSON.parse(source); } catch { invalid(`invalid JSON in ${file}.`); }
  return mergeConfig(env.BASE_URL, overrides);
}
