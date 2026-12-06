'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { resolveWhatsAppWebVersion } = require('../utils/whatsappVersion');

function setVersionOverride(t, value) {
  const previous = process.env.WA_WEB_VERSION;
  if (value === undefined) delete process.env.WA_WEB_VERSION;
  else process.env.WA_WEB_VERSION = value;
  t.after(() => {
    if (previous === undefined) delete process.env.WA_WEB_VERSION;
    else process.env.WA_WEB_VERSION = previous;
  });
}

test('uses the current version when WhatsApp Web metadata is available', async () => {
  const result = await resolveWhatsAppWebVersion(async (options) => {
    assert.equal(options.timeout, 10_000);
    return { version: [2, 3000, 1234567890], isLatest: true };
  });

  assert.deepEqual(result.version, [2, 3000, 1234567890]);
  assert.equal(result.source, 'live WhatsApp Web metadata');
});

test('uses the last-known revision and configured override when WhatsApp responds 429', async (t) => {
  setVersionOverride(t, '2.3000.1234567891');
  const result = await resolveWhatsAppWebVersion(async () => ({
    version: [2, 3000, 1000000000],
    isLatest: false,
    error: { message: 'Request failed with status code 429', response: { status: 429 } },
  }));

  assert.deepEqual(result.version, [2, 3000, 1234567891]);
  assert.match(result.source, /fallback after HTTP 429/);
});

test('uses the last-known revision when the version request throws HTTP 429', async (t) => {
  setVersionOverride(t, '');
  const result = await resolveWhatsAppWebVersion(async () => {
    throw Object.assign(new Error('Too Many Requests'), { response: { status: 429 } });
  });

  assert.deepEqual(result.version, [2, 3000, 1057597896]);
  assert.match(result.source, /fallback after HTTP 429/);
});

test('refuses a stale fallback for errors other than HTTP 429', async () => {
  await assert.rejects(
    resolveWhatsAppWebVersion(async () => ({
      version: [2, 3000, 1000000000],
      isLatest: false,
      error: { message: 'Request failed with status code 404', response: { status: 404 } },
    })),
    /refusing a stale fallback/,
  );
});
