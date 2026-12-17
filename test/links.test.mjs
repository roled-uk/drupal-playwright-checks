import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normaliseLink, filterLinks } from '../src/links.mjs';

const page = 'https://example.com/news/item';
test('relative and absolute links normalise, deduplicate and retain queries', () => {
  assert.deepEqual(filterLinks(['../about#team', '/about', 'https://example.com/about', '?page=2#top', '/about?q=1'], page), [
    'https://example.com/about', 'https://example.com/news/item?page=2', 'https://example.com/about?q=1',
  ]);
  assert.equal(normaliseLink(' /about ', page), 'https://example.com/about');
  assert.equal(normaliseLink('//example.com:443/about', page), 'https://example.com/about');
  assert.equal(normaliseLink('/bad%escape', page), 'https://example.com/bad%escape');
});

test('non-navigation, external, malformed and logout links are excluded', () => {
  const excluded = [null, '', ' ', '#', '#main', 'mailto:hello@example.com', 'tel:123', 'javascript:void(0)',
    'data:text/plain,hello', 'https://example.org/', 'http://example.com/', 'https://example.com:444/',
    'http://[', '/user/logout', '/user/logout?token=example', '/user/logout/', '/user/%6cogout', '/user/logout/confirm'];
  for (const href of excluded) assert.equal(normaliseLink(href, page), null, String(href));
  assert.equal(normaliseLink('/user/logout-info', page), 'https://example.com/user/logout-info');
  assert.deepEqual(filterLinks(['/local'], 'https://example.org/redirected', page), []);
});
