'use strict';

const assert = require('node:assert/strict');
const { once } = require('node:events');
const express = require('express');
const { test } = require('node:test');
const { createWebPairingRouter } = require('../server/webPairing');

function createPairManager() {
  const pending = new Map();
  return {
    isConnected: () => false,
    isValid: (phone) => pending.has(phone),
    getPending: (phone) => pending.get(phone) || null,
    setPending: (phone, code) => pending.set(phone, { code, expiry: Date.now() + 120_000 }),
    activeCount: () => 0,
    pendingCount: () => pending.size,
  };
}

async function startTestServer(t, startWhatsApp, pairManager = createPairManager()) {
  const app = express();
  app.use(express.json());
  app.use('/api/pair', createWebPairingRouter({ startWhatsApp, pairManager }));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    server.closeAllConnections?.();
    server.close();
  });
  const { port } = server.address();
  return { baseUrl: `http://127.0.0.1:${port}`, pairManager };
}

async function requestCode(baseUrl, phone) {
  const response = await fetch(`${baseUrl}/api/pair/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
    body: JSON.stringify({ phone }),
  });
  return { response, data: await response.json() };
}

async function readStatus(baseUrl, requestId) {
  const response = await fetch(`${baseUrl}/api/pair/status`, {
    headers: {
      'X-Requested-With': 'XMLHttpRequest',
      'X-Pair-Request-ID': requestId,
    },
  });
  return { response, data: await response.json() };
}

test('status returns a generated pairing code from the backend manager', async (t) => {
  const pairManager = createPairManager();
  const { baseUrl } = await startTestServer(t, async (phone) => {
    pairManager.setPending(phone, 'ABCDEFGH');
  }, pairManager);

  const started = await requestCode(baseUrl, '447700900123');
  assert.equal(started.response.status, 202);
  assert.match(started.data.requestId, /^[A-Za-z0-9_-]{32}$/);

  const status = await readStatus(baseUrl, started.data.requestId);
  assert.equal(status.response.status, 200);
  assert.equal(status.data.status, 'code');
  assert.equal(status.data.code, 'ABCDEFGH');
  assert.ok(status.data.expiresIn > 0);
});

test('startup rejection produces an actionable safe status instead of a silent generic wait', async (t) => {
  const { baseUrl } = await startTestServer(t, async () => {
    throw new Error('Timed out waiting for WhatsApp pairing readiness.');
  });

  const started = await requestCode(baseUrl, '447700900124');
  assert.equal(started.response.status, 202);

  let status;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    status = await readStatus(baseUrl, started.data.requestId);
    if (status.data.status === 'failed') break;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }

  assert.equal(status.data.status, 'failed');
  assert.match(status.data.error, /WhatsApp did not respond in time/i);
  assert.match(status.data.error, /Render logs/i);
  assert.doesNotMatch(status.data.error, /447700900124|Timed out connecting/i);
});

test('remote 405 reports a registration handshake failure rather than a wrong entered code', async (t) => {
  const { baseUrl } = await startTestServer(t, async () => {
    throw Object.assign(new Error('Connection Failure'), { output: { statusCode: 405 } });
  });

  const started = await requestCode(baseUrl, '447700900125');
  let status;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    status = await readStatus(baseUrl, started.data.requestId);
    if (status.data.status === 'failed') break;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }

  assert.equal(status.data.status, 'failed');
  assert.match(status.data.error, /handshake \(405\)/i);
  assert.match(status.data.error, /not an incorrect code-entry error/i);
  assert.doesNotMatch(status.data.error, /447700900125|Connection Failure/i);
});

test('invalid phone is rejected before the WhatsApp startup function runs', async (t) => {
  let started = false;
  const { baseUrl } = await startTestServer(t, async () => { started = true; });
  const result = await requestCode(baseUrl, '123');

  assert.equal(result.response.status, 400);
  assert.equal(started, false);
  assert.match(result.data.error, /country code/i);
});
