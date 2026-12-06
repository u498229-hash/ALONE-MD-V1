'use strict';

const express = require('express');
const { randomBytes } = require('crypto');
const QRCode = require('qrcode');
const logger = require('../utils/logger');

const START_WINDOW_MS = 15 * 60 * 1000;
const MAX_STARTS_PER_IP = 3;
const STARTUP_TIMEOUT_MS = 60_000;
const REQUEST_TTL_MS = 5 * 60 * 1000;
const CODE_WINDOW_MS = 2 * 60 * 1000;
const QR_WINDOW_MS = 60 * 1000;
const MAX_QR_PER_IP = 20;
const MAX_QR_TEXT_LENGTH = 500;

function pairingFailureMessage(error) {
  const detail = String(error?.message || '').toLowerCase();
  const statusCode = Number(error?.output?.statusCode ?? error?.statusCode);
  if (statusCode === 405) {
    return 'WhatsApp rejected the device-registration handshake (405). This is not an incorrect code-entry error; check the Render logs.';
  }
  if (/timed? out|timeout/.test(detail)) {
    return 'WhatsApp did not respond in time. Check the Render logs and try again later.';
  }
  if (/connection closed|socket|websocket/.test(detail)) {
    return 'The server lost its WhatsApp connection before generating a code. Check the Render logs.';
  }
  return 'WhatsApp could not generate a pairing code. Confirm this number is active on WhatsApp, use its full country code, and check the Render logs.';
}

function createWebPairingRouter({ startWhatsApp, pairManager, now = Date.now, uptime = () => process.uptime() }) {
  if (typeof startWhatsApp !== 'function' || !pairManager) {
    throw new TypeError('startWhatsApp and pairManager are required.');
  }

  const router = express.Router();
  const requests = new Map();
  const requestByPhone = new Map();
  const startsByIp = new Map();
  const qrByIp = new Map();

  const removeRequest = (requestId) => {
    const request = requests.get(requestId);
    if (!request) return;
    requests.delete(requestId);
    if (requestByPhone.get(request.phone) === requestId) requestByPhone.delete(request.phone);
  };

  const pruneExpired = () => {
    const current = now();
    for (const [requestId, request] of requests) {
      if (current >= request.expiresAt) removeRequest(requestId);
    }
    for (const [ip, bucket] of startsByIp) {
      if (current >= bucket.resetAt) startsByIp.delete(ip);
    }
    for (const [ip, bucket] of qrByIp) {
      if (current >= bucket.resetAt) qrByIp.delete(ip);
    }
  };

  const allowStart = (ip) => {
    const current = now();
    let bucket = startsByIp.get(ip);
    if (!bucket || current >= bucket.resetAt) bucket = { count: 0, resetAt: current + START_WINDOW_MS };
    if (bucket.count >= MAX_STARTS_PER_IP) {
      startsByIp.set(ip, bucket);
      return Math.max(1, Math.ceil((bucket.resetAt - current) / 1000));
    }
    bucket.count += 1;
    startsByIp.set(ip, bucket);
    return 0;
  };

  const allowQr = (ip) => {
    const current = now();
    let bucket = qrByIp.get(ip);
    if (!bucket || current >= bucket.resetAt) bucket = { count: 0, resetAt: current + QR_WINDOW_MS };
    if (bucket.count >= MAX_QR_PER_IP) {
      qrByIp.set(ip, bucket);
      return Math.max(1, Math.ceil((bucket.resetAt - current) / 1000));
    }
    bucket.count += 1;
    qrByIp.set(ip, bucket);
    return 0;
  };

  router.use((req, res, next) => {
    res.set({
      'Cache-Control': 'no-store, max-age=0',
      Pragma: 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    });
    if (req.get('X-Requested-With') !== 'XMLHttpRequest') {
      return res.status(403).json({ error: 'Request rejected.' });
    }
    next();
  });

  router.get('/overview', (req, res) => {
    const activeConnections = typeof pairManager.activeCount === 'function' ? pairManager.activeCount() : 0;
    const pendingPairs = typeof pairManager.pendingCount === 'function' ? pairManager.pendingCount() : 0;
    return res.json({
      status: 'online',
      backendNodes: 1,
      activeConnections,
      pendingPairs,
      uptimeSeconds: Math.max(0, Math.floor(Number(uptime()) || 0)),
    });
  });

  router.post('/qr', async (req, res) => {
    pruneExpired();
    const text = String(req.body?.text || '').trim();
    if (!text || text.length > MAX_QR_TEXT_LENGTH) {
      return res.status(400).json({ error: 'Enter text or a link up to 500 characters.' });
    }
    const ip = String(req.ip || req.socket?.remoteAddress || 'unknown').slice(0, 100);
    const retryAfter = allowQr(ip);
    if (retryAfter) {
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({ error: 'Too many QR requests. Please wait before trying again.' });
    }
    try {
      const dataUrl = await QRCode.toDataURL(text, {
        errorCorrectionLevel: 'M',
        margin: 1,
        width: 256,
        color: { dark: '#08111f', light: '#ffffff' },
      });
      return res.json({ dataUrl });
    } catch {
      return res.status(500).json({ error: 'Could not generate this QR code.' });
    }
  });

  router.post('/start', (req, res) => {
    pruneExpired();
    const phone = String(req.body?.phone || '').replace(/\D/g, '');
    if (phone.length < 10 || phone.length > 15) {
      return res.status(400).json({ error: 'Enter a valid phone number with country code (10–15 digits).' });
    }

    const ip = String(req.ip || req.socket?.remoteAddress || 'unknown').slice(0, 100);
    const retryAfter = allowStart(ip);
    if (retryAfter) {
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({ error: 'Too many pairing requests. Please wait before trying again.' });
    }

    if (pairManager.isConnected(phone)) {
      return res.status(200).json({ status: 'connected', message: 'This WhatsApp account is already connected.' });
    }

    const currentId = requestByPhone.get(phone);
    const currentRequest = currentId && requests.get(currentId);
    if (currentRequest && currentRequest.expiresAt > now()) {
      const codeExpired = currentRequest.codeExpiresAt && now() >= currentRequest.codeExpiresAt;
      const timedOut = currentRequest.error || (now() - currentRequest.createdAt > STARTUP_TIMEOUT_MS && !pairManager.isValid(phone));
      if (codeExpired || timedOut) {
        removeRequest(currentId);
      } else {
        if (String(req.body?.requestId || '') === currentId) {
          return res.status(202).json({ requestId: currentId, status: 'starting' });
        }
        return res.status(409).json({ error: 'A pairing request for this number is already in progress.' });
      }
    }

    if (pairManager.isValid(phone)) {
      return res.status(409).json({ error: 'A pairing request for this number is already in progress.' });
    }

    const requestId = randomBytes(24).toString('base64url');
    const request = {
      phone,
      createdAt: now(),
      expiresAt: now() + REQUEST_TTL_MS,
      codeExpiresAt: null,
      error: null,
      pollWindowStart: now(),
      pollCount: 0,
    };
    requests.set(requestId, request);
    requestByPhone.set(phone, requestId);

    Promise.resolve()
      .then(() => startWhatsApp(phone, null, null, null, true))
      .catch((error) => {
        logger.error('Website pairing startup failed:', error?.stack || error?.message || error);
        request.error = pairingFailureMessage(error);
      });

    return res.status(202).json({ requestId, status: 'starting' });
  });

  router.get('/status', (req, res) => {
    pruneExpired();
    const requestId = String(req.get('X-Pair-Request-ID') || '');
    if (!/^[A-Za-z0-9_-]{32}$/.test(requestId)) {
      return res.status(404).json({ error: 'Pairing request not found.' });
    }

    const request = requests.get(requestId);
    if (!request) return res.status(404).json({ error: 'Pairing request not found or expired.' });

    const current = now();
    if (current - request.pollWindowStart >= 60_000) {
      request.pollWindowStart = current;
      request.pollCount = 0;
    }
    request.pollCount += 1;
    if (request.pollCount > 45) {
      return res.status(429).json({ error: 'Please slow down status checks.' });
    }

    if (pairManager.isConnected(request.phone)) {
      return res.json({ status: 'connected', message: 'WhatsApp is connected successfully.' });
    }

    if (request.error) return res.json({ status: 'failed', error: request.error });

    const pending = pairManager.getPending(request.phone);
    if (pending?.code) {
      const expiresAt = Number(pending.expiry) || request.createdAt + CODE_WINDOW_MS;
      request.codeExpiresAt = expiresAt;
      const remaining = Math.max(0, Math.ceil((expiresAt - current) / 1000));
      if (remaining > 0) return res.json({ status: 'code', code: pending.code, expiresIn: remaining });
    }

    if (request.codeExpiresAt && current >= request.codeExpiresAt) {
      return res.json({ status: 'expired', message: 'The pairing code expired. Start a new request.' });
    }

    if (current - request.createdAt > STARTUP_TIMEOUT_MS) {
      return res.json({
        status: 'failed',
        error: 'WhatsApp did not produce a pairing code within 60 seconds. Check the Render logs before trying again.',
      });
    }

    return res.json({ status: 'starting', message: 'Connecting to WhatsApp…' });
  });

  return router;
}

module.exports = { createWebPairingRouter };
