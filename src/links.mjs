export function normaliseLink(href, pageURL, siteURL = pageURL) {
  if (typeof href !== 'string' || !href.trim() || href.trim().startsWith('#')) return null;
  let url;
  try { url = new URL(href.trim(), pageURL); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol) || url.origin !== new URL(siteURL).origin) return null;
  if (url.username || url.password || /^\/user\/logout(?:\/|$)/i.test(decodeURIComponentSafe(url.pathname))) return null;
  url.hash = '';
  return url.href;
}

function decodeURIComponentSafe(path) {
  try { return decodeURIComponent(path); } catch { return path; }
}

export function filterLinks(hrefs, pageURL, siteURL = pageURL) {
  return [...new Set(hrefs.map(href => normaliseLink(href, pageURL, siteURL)).filter(Boolean))];
}
