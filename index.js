// ============================================
//         UZAIR MD BOT — INDEX.JS
//         Main Entry Point
// ============================================

'use strict';

const fs = require('fs');
const path = require('path');
const config = require('./config/config');
const logger = require('./utils/logger');

logger.banner();

const dirs = ['./sessions', './database', './assets', './logs'];
dirs.forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});
logger.info('Directories verified.');

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err.message);
});
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason?.message || reason);
});
logger.info('Anti-crash handler enabled.');

// WhatsApp sessions run independently of Telegram. New sessions are paired in the website.
const { startWhatsApp, restoreAllSessions } = require('./core/whatsapp');
(async () => {
  try {
    await restoreAllSessions();
    logger.success('All saved sessions restored.');
  } catch (err) {
    logger.error('Session restore error:', err.message);
  }
})();

let webServer;
try {
  const express = require('express');
  const app = express();
  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
  app.use(express.json({ limit: '2kb' }));

  const { createWebPairingRouter } = require('./server/webPairing');
  const pairManager = require('./pair/pairManager');
  app.use('/api/pair', createWebPairingRouter({ startWhatsApp, pairManager }));

  app.get(['/', '/pair'], (req, res) => {
    res.set({
      'Cache-Control': 'no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
    });
    res.sendFile(path.join(__dirname, 'public', 'pair.html'));
  });

  app.use(express.static(path.join(__dirname, 'public'), { index: false, maxAge: '1h' }));

  app.get('/healthz', (req, res) => {
    res.json({
      bot: 'UZAIR MD BOT',
      version: config.version,
      status: 'running',
      uptime: `${Math.floor(process.uptime())}s`,
    });
  });
  app.get('/ping', (req, res) => res.send('pong'));

  webServer = app.listen(config.port, () => {
    logger.success(`Pairing website and web server running on port ${config.port}`);
  });
} catch (err) {
  logger.warn('Express server not started:', err.message);
}

const shutdown = () => {
  logger.warn('Shutting down...');
  if (webServer) return webServer.close(() => process.exit(0));
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

logger.success('UZAIR MD Bot is initialized.');
