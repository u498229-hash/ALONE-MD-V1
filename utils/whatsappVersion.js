'use strict';

// Last-known WhatsApp Web revision observed directly from sw.js on 2026-12-06.
// WA_WEB_VERSION can override this value when the upstream endpoint is rate-limited.
const LAST_KNOWN_VERSION = [2, 3000, 1057597896];

function parseVersion(value) {
  const version = Array.isArray(value)
    ? value.map(Number)
    : String(value || '').trim().split(/[.,\s]+/).map(Number);
  if (version.length !== 3 || !version.every((part) => Number.isInteger(part) && part > 0)) return null;
  return version;
}

function fallbackVersion() {
  return parseVersion(process.env.WA_WEB_VERSION) || [...LAST_KNOWN_VERSION];
}

async function resolveWhatsAppWebVersion(fetchLatestWaWebVersion) {
  let result;
  try {
    result = await fetchLatestWaWebVersion({ timeout: 10_000 });
  } catch (error) {
    const statusCode = Number(error?.response?.status);
    if (statusCode === 429) {
      return { version: fallbackVersion(), source: 'last-known fallback after HTTP 429' };
    }
    throw new Error(`Could not fetch the current WhatsApp Web version: ${error?.message || error}.`);
  }

  const liveVersion = parseVersion(result?.version);
  if (result?.isLatest && liveVersion) {
    return { version: liveVersion, source: 'live WhatsApp Web metadata' };
  }

  const statusCode = Number(result?.error?.response?.status);
  if (statusCode === 429) {
    return { version: fallbackVersion(), source: 'last-known fallback after HTTP 429' };
  }

  const detail = result?.error?.message || 'version metadata was not current';
  throw new Error(`Could not fetch the current WhatsApp Web version; refusing a stale fallback (${detail}).`);
}

module.exports = { resolveWhatsAppWebVersion, parseVersion };
