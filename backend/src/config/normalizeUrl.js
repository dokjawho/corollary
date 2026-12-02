/**
 * One definition of "same link", used by the catalog sync, the submission route and the tests.
 * http/https, www., trailing slashes, #fragments, tracking params and arXiv /pdf/ vs /abs/ and
 * version suffixes (v2) all count as the same resource.
 */
const TRACKING = /^(utm_|fbclid$|gclid$|mc_|ref$|ref_src$|igshid$)/i;

function normalizeUrl(raw) {
  let u;
  try {
    u = new URL(String(raw).trim());
  } catch (e) {
    return String(raw || '').trim().toLowerCase();
  }
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  let pathname = u.pathname.replace(/\/{2,}/g, '/');

  if (host === 'arxiv.org') {
    pathname = pathname.replace(/^\/pdf\//, '/abs/').replace(/\.pdf$/i, '').replace(/v\d+$/i, '');
  }
  if (host === 'youtu.be') {
    return `youtube.com/watch?v=${pathname.slice(1)}`;
  }
  if (host === 'doi.org' || host === 'dx.doi.org') {
    return `doi.org${pathname.toLowerCase()}`;
  }
  if (pathname.length > 1) pathname = pathname.replace(/\/+$/, '');

  const kept = [...u.searchParams.entries()].filter(([k]) => !TRACKING.test(k)).sort(([a], [b]) => a.localeCompare(b));
  const search = kept.length ? '?' + kept.map(([k, v]) => `${k}=${v}`).join('&') : '';
  return `${host}${pathname}${search}`;
}

module.exports = { normalizeUrl };
