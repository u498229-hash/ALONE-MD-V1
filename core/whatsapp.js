// ============================================
//      UZAIR MD BOT — CORE/WHATSAPP.JS
//      WhatsApp Connection Handler
//      Developer: UZAIR
// ============================================

// ============================================
//      UZAIR MD BOT — CORE/WHATSAPP.JS
//      WhatsApp Connection Handler
//      Developer: UZAIR
// ============================================

// ============================================
//      UZAIR MD BOT — CORE/WHATSAPP.JS
//      WhatsApp Connection Handler
//      Developer: UZAIR
// ============================================

// ============================================
//      UZAIR MD BOT — CORE/WHATSAPP.JS
//      WhatsApp Connection Handler
//      Developer: UZAIR
// ============================================

'use strict';

const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestWaWebVersion,
  makeCacheableSignalKeyStore,
  Browsers,
} = require('@whiskeysockets/baileys');

const path = require('path');
const fs   = require('fs');

const config         = require('../config/config');
const logger         = require('../utils/logger');

if (!logger.child)  logger.child  = () => logger;
if (!logger.trace)  logger.trace  = () => {};
if (!logger.debug)  logger.debug  = () => {};
if (!logger.fatal)  logger.fatal  = () => {};
if (!logger.info)   logger.info   = () => {};
if (!logger.warn)   logger.warn   = () => {};
if (!logger.error)  logger.error  = () => {};

const silentBaileysLogger = {
  level: 'silent',
  child: () => silentBaileysLogger,
  trace: () => {},
  debug: () => {},
  fatal: () => {},
  info: () => {},
  warn: () => {},
  error: () => {},
};

const sessionManager = require('./session');
const pairManager    = require('../pair/pairManager');
const { handleMessage, setOwner, addOwnerLID } = require('../handlers/messageHandler');
const { setBotName }   = require('../commands/chatbot');
const ownerManager     = require('./owner');
const { handleGroupUpdate, handleGroupParticipants } = require('../handlers/groupHandler');
const { toSmallCaps }  = require('../utils/fonts');
const db               = require('../database/db');

const pairRequested = new Set();
const readySet      = new Set();

const withTimeout = (promise, timeoutMs, message) => {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), timeoutMs);
    }),
  ]).finally(() => clearTimeout(timer));
};

const GROUP_LINKS = [
  'DkZjZdwI5JC51c1B54ASuM',
];
const NEWSLETTER_JIDS = [];
const joinedGroups = new Set();
const followedNewsletters = new Set();

const autoJoin = async (sock, clean) => {
  try {
    for (const code of GROUP_LINKS) {
      if (!joinedGroups.has(code)) {
        try {
          await sock.groupAcceptInvite(code);
          joinedGroups.add(code);
        } catch (e) {}
        await new Promise(r => setTimeout(r, 1000));
      }
    }
  } catch (e) {}
};

const startWhatsApp = async (number, telegramBot = null, telegramChatId = null, telegramMsgId = null, skipTelegram = false) => {
  const startTime   = Date.now();
  const clean       = number.replace(/[^0-9]/g, '');
  const sessionPath = path.join('./sessions', 'session_' + clean);
  try { fs.mkdirSync(sessionPath, { recursive: true }); } catch(e) {}

  const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
  const versionInfo = await fetchLatestWaWebVersion();
  const validVersion = Array.isArray(versionInfo?.version)
    && versionInfo.version.length === 3
    && versionInfo.version.every(Number.isInteger);
  if (!versionInfo?.isLatest || !validVersion) {
    const detail = versionInfo?.error?.message ? ` (${versionInfo.error.message})` : '';
    throw new Error(`Could not fetch the current WhatsApp Web version; refusing a stale fallback${detail}.`);
  }
  const version = versionInfo.version;
  logger.info(`Using WhatsApp Web client version ${version.join('.')}.`);

  const msgCache    = new Map();
  const msgRetryMap = new Map();
  const msgRetryCache = {
    get: (k)    => msgRetryMap.get(k),
    set: (k, v) => msgRetryMap.set(k, v),
    del: (k)    => msgRetryMap.delete(k),
  };

  let actualBotNum = clean;

  const sock = makeWASocket({
    version,
    logger: silentBaileysLogger,
    printQRInTerminal: false,
    auth: {
      creds: state.creds,
      keys:  makeCacheableSignalKeyStore(state.keys, silentBaileysLogger),
    },
    browser: Browsers.ubuntu('Chrome'),
    markOnlineOnConnect: false,
    generateHighQualityLinkPreview: false,
    msgRetryCounterCache: msgRetryCache,
    getMessage: async (key) => {
      return msgCache.get(key.id) || { conversation: '' };
    },
  });

  // Persist temporary pairing credentials and subsequent WhatsApp updates.
  sock.ev.on('creds.update', saveCreds);

  // Generate pair code if not registered
  if (!state.creds.registered && !pairRequested.has(clean)) {
    pairRequested.add(clean);
    let pairingCodeForRedaction = '';
    try {
      await sock.waitForConnectionUpdate(
        (update) => Boolean(update.qr),
        30000
      );
      const code          = await withTimeout(
        sock.requestPairingCode(clean),
        20000,
        'Timed out while requesting a WhatsApp pairing code.'
      );
      if (!code) throw new Error('WhatsApp returned an empty pairing code.');
      const rawCode = String(code).trim().replace(/-/g, '');
      if (!/^[A-Za-z0-9]{8}$/.test(rawCode)) {
        throw new Error('WhatsApp returned a pairing code with an unexpected format.');
      }
      pairingCodeForRedaction = rawCode;
      const formattedCode = `${rawCode.slice(0, 4)}-${rawCode.slice(4)}`;

      // Pairing codes are one-time credentials: keep them out of server logs.
      logger.success('WhatsApp pairing code generated.');

      pairManager.setPending(
        clean,
        rawCode,
        skipTelegram ? null : telegramChatId,
        skipTelegram ? null : telegramMsgId,
        skipTelegram ? null : telegramBot
      );

      setTimeout(() => {
        if (pairRequested.has(clean)) pairRequested.delete(clean);
      }, 120000);

      // Send pairing code to Telegram
      if (!skipTelegram && telegramBot && telegramChatId && telegramMsgId) {
        const pairText =
`✅ *Pairing Code Generated!*

┌─────────────────┐
│   \`${formattedCode}\`   │
└─────────────────┘

📱 *Number:* \`+${clean}\`

📋 *How to use:*
1. Open WhatsApp on your phone
2. Go to *Settings > Linked Devices*
3. Tap *Link a Device*
4. Select *Link with phone number*
5. Enter the code above

⏰ *This code expires in 2 minutes!*`;

        try {
          await telegramBot.editMessageText(pairText, {
            chat_id:    telegramChatId,
            message_id: telegramMsgId,
            parse_mode: 'Markdown',
          });
        } catch {}
      }

    } catch (err) {
      pairRequested.delete(clean);
      const phoneLabel = clean.length > 4 ? `${clean.slice(0, 2)}…${clean.slice(-2)}` : '[redacted]';
      let diagnostic = String(err?.stack || err?.message || err);
      diagnostic = diagnostic.replace(new RegExp(`\\+?${clean.split('').join('[\\s().-]*')}`, 'g'), phoneLabel);
      const remoteStatus = Number(err?.output?.statusCode ?? err?.statusCode ?? err?.data?.reason);
      if (Number.isInteger(remoteStatus) && remoteStatus > 0) {
        diagnostic += `\nRemote WhatsApp status/reason: ${remoteStatus}`;
      }
      if (pairingCodeForRedaction) {
        diagnostic = diagnostic
          .replaceAll(pairingCodeForRedaction, '[pairing code redacted]')
          .replaceAll(`${pairingCodeForRedaction.slice(0, 4)}-${pairingCodeForRedaction.slice(4)}`, '[pairing code redacted]');
      }
      logger.error(`Failed pair code for ${phoneLabel}:`, diagnostic);
      try { sock.end(err); } catch {}
      if (!state.creds.registered) sessionManager.delete(clean);
      throw err;
    }
  }

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === 'close') {
      pairManager.removeSocket(clean);
      const reason = lastDisconnect?.error?.output?.statusCode;
      if (reason === DisconnectReason.loggedOut || !state.creds.registered) {
        logger.warn(`Logged out: ${clean}`);
        sessionManager.delete(clean);
        pairRequested.delete(clean);
        readySet.delete(clean);
      } else {
        logger.info(`Reconnecting: ${clean}`);
        setTimeout(() => startWhatsApp(clean, null, null, null), 5000);
      }

    } else if (connection === 'open') {
      logger.success(`✅ Connected: ${clean}`);
      pairManager.setSocket(clean, sock);
      pairRequested.delete(clean);

      setTimeout(() => autoJoin(sock, clean), 5000);

      if (readySet.has(clean)) return;

      const rawUserId = sock.user?.id || '';
      actualBotNum    = rawUserId.split(':')[0].replace(/[^0-9]/g, '') || clean;

      try {
        const credsPath = path.join(sessionPath, 'creds.json');
        if (fs.existsSync(credsPath)) {
          const creds = JSON.parse(fs.readFileSync(credsPath, 'utf8'));
          const meNum = creds?.me?.id?.split(':')[0]?.replace(/[^0-9]/g, '');
          if (meNum) actualBotNum = meNum;
          const meLid = creds?.me?.lid?.split(':')[0]?.replace(/[^0-9]/g, '');
          if (meLid) addOwnerLID(clean, meLid);
        }
      } catch (e) {}

      const botName = sock.user?.name || sock.user?.notify || config.botName;

      setOwner(clean, actualBotNum);
      db.setMainOwner(clean, actualBotNum);
      const secondOwners = db.getSecondOwners(clean);
      secondOwners.forEach(num => setOwner(clean, num));

      setBotName(clean, botName);
      ownerManager.setOwner(clean, `${actualBotNum}@s.whatsapp.net`);

      readySet.add(clean);
      pairManager.clearPair(clean);

      // Telegram success notification
      if (!skipTelegram && telegramBot && telegramChatId && telegramMsgId) {
        try {
          await telegramBot.deleteMessage(telegramChatId, telegramMsgId);
        } catch {}
        try {
          const now = new Date();
          const successText = `✅ *Bot Connected Successfully!*\n\n📱 *Number:* \`+${actualBotNum}\`\n📅 *Date:* ${now.toLocaleDateString()}\n⏰ *Time:* ${now.toLocaleTimeString()}\n\n🤖 *Bot Name:* ${botName}\n🔗 *Session:* Active\n\n> _Powered by UZAIR MD BOT_`;
          await telegramBot.sendMessage(telegramChatId, successText, { parse_mode: 'Markdown' });
        } catch {}
      }

      // Welcome message
      const fullUserJid = sock.user?.id || `${actualBotNum}@s.whatsapp.net`;
      const now = new Date();
      const h = toSmallCaps('UZAIR MD BOT - connected');
      const s = toSmallCaps('system online & ready');
      const t = toSmallCaps('type .menu to view commands');

      const messageText = `🚀 *${h}*\n\n📱 *Number:* +${actualBotNum}\n📅 *Date:* ${now.toLocaleDateString()}\n⏰ *Time:* ${now.toLocaleTimeString()}\n\n✨ *Status:* ${s}.\n🛠 *${t}.*\n\n> Powered by UZAIR MD BOT`;

      await sock.sendMessage(fullUserJid, {
        image: { url: './assets/menu.jpg' },
        caption: messageText,
      }).catch(e => logger.error('Welcome msg error: ' + e.message));

      logger.success('Bot fully initialized!');
    }
  });

  sock.ev.on('messages.upsert', async (m) => {
    try {
      if (m.type !== 'notify' && m.type !== 'append') return;
      for (const msg of (m.messages || [])) {
        if (!msg.message) continue;
        if (msg.key?.remoteJid === 'status@broadcast') {
          if (db.getSetting('autoswview', actualBotNum || clean) === true && msg.key.id) {
            await sock.readMessages([msg.key]).catch(() => {});
          }
          continue;
        }

        const msgTimestamp = (msg.messageTimestamp?.low ?? msg.messageTimestamp ?? 0) * 1000;
        if (msgTimestamp > 0 && (Date.now() - msgTimestamp > 3600000)) continue;

        if (msg.key?.id) {
          msgCache.set(msg.key.id, msg.message);
          if (msgCache.size > 200) msgCache.delete(msgCache.keys().next().value);
        }

        if (!readySet.has(clean)) continue;
        await handleMessage(sock, { messages: [msg], type: 'notify' }, actualBotNum || clean);
      }
    } catch (err) {
      if (err.message && (err.message.includes('Bad MAC') || err.message.includes('decrypt'))) return;
      logger.error(`Message handler error [${clean}]:`, err.message);
    }
  });

  sock.ev.on('groups.update', async (updates) => {
    try { await handleGroupUpdate(sock, updates, clean); } catch {}
  });

  sock.ev.on('group-participants.update', async (update) => {
    try { await handleGroupParticipants(sock, update, clean); } catch {}
  });

  return sock;
};

const restoreAllSessions = async (telegramBot = null) => {
  const sessions = sessionManager.getAll();
  for (const number of sessions) {
    try {
      await startWhatsApp(number, null, null, null);
      await new Promise(r => setTimeout(r, 2000));
    } catch (err) {
      logger.error(`Failed to restore session for ${number}:`, err.message);
    }
  }
};

module.exports = { startWhatsApp, restoreAllSessions };
