'use strict';

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const config = require('../../config/config');
const db = require('../../database/db');
const { buildQuotedMessage, unwrapMessage } = require('../quoted');

const fetchJson = async (url, options = {}) => {
  const response = await axios({
    method: 'GET',
    url,
    timeout: options.timeout || 15000,
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; UZAIR-MD-Bot/1.0)',
      ...(options.headers || {}),
    },
    ...options,
  });
  return response.data;
};

const pickRandom = (arr = []) => arr.length ? arr[Math.floor(Math.random() * arr.length)] : undefined;

function storedFiles(ctx, extensions) {
  const root = path.resolve(process.cwd(), 'downloads');
  const sessionDir = path.join(root, `session_${(ctx.cleanBotNum || '').replace(/[^0-9]/g, '')}`);
  for (const folder of [sessionDir, root]) {
    if (!fs.existsSync(folder)) continue;
    try {
      const files = fs.readdirSync(folder, { withFileTypes: true })
        .filter(entry => entry.isFile() && extensions.includes(path.extname(entry.name).toLowerCase()))
        .map(entry => entry.name);
      if (files.length) return files;
    } catch {}
  }
  return [];
}

function legacySocket(sock) {
  return new Proxy(sock, {
    get(target, property) {
      if (property === 'sendMessage') {
        return (chat, content, options, legacyOptions) => {
          if (typeof options === 'string' && legacyOptions && typeof legacyOptions === 'object') {
            return target.sendMessage(chat, content, legacyOptions);
          }
          return target.sendMessage(chat, content, options);
        };
      }
      const value = Reflect.get(target, property, target);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

function buildHiraContext(ctx) {
  const args = ctx.args || [];
  const text = args.join(' ');
  const quoted = buildQuotedMessage(ctx.msg);
  const rawMessage = ctx.msg || {};
  const message = unwrapMessage(rawMessage.message || {});
  const info = Object.values(message).find(value => value?.contextInfo)?.contextInfo;
  const m = Object.assign({}, rawMessage, {
    chat: ctx.from,
    sender: ctx.sender,
    isGroup: ctx.isGroup,
    mentionedJid: info?.mentionedJid || [...text.matchAll(/@([0-9]{5,16})/g)].map(value => `${value[1]}@s.whatsapp.net`),
    quoted,
    text,
    reply: ctx.reply,
  });
  const cleanNum = (ctx.cleanBotNum || ctx.botNum || '').replace(/[^0-9]/g, '');
  const ownerNumber = db.getMainOwner(cleanNum) || config.ownerNumber || '';
  const owner = [ownerNumber, ...(db.getSecondOwners(cleanNum) || [])]
    .filter(Boolean).map(number => `${String(number).replace(/[^0-9]/g, '')}@s.whatsapp.net`);
  const prefix = ctx.config?.prefix || config.prefix || '.';
  const command = ctx.command || '';

  return {
    ...ctx,
    reply: ctx.reply,
    replygcxeon: ctx.reply,
    XeonBotInc: legacySocket(ctx.sock),
    sock: ctx.sock,
    from: ctx.from,
    m,
    quoted,
    sender: ctx.sender,
    isGroup: ctx.isGroup,
    isOwner: !!ctx.isOwner,
    XeonTheCreator: !!ctx.isOwner,
    args,
    text,
    q: text,
    body: ctx.body || `${prefix}${command} ${text}`.trim(),
    prefix,
    command,
    owner,
    ApkXeon: storedFiles(ctx, ['.apk']),
    ImageXeon: storedFiles(ctx, ['.jpg', '.jpeg', '.png', '.webp', '.gif']),
    DocXeon: storedFiles(ctx, ['.pdf']),
    VideoXeon: storedFiles(ctx, ['.mp4', '.mkv', '.mov', '.webm']),
    VoiceNoteXeon: storedFiles(ctx, ['.mp3', '.ogg', '.opus', '.m4a', '.wav']),
    ZipXeon: storedFiles(ctx, ['.zip', '.rar', '.7z']),
    themeemoji: '🪀',
    pickRandom,
    fetchJson,
    XeonStickWait: () => ctx.react?.('⏳'),
    XeonStickOwner: () => ctx.reply('❌ Ye command sirf Owner use kar sakta hai!'),
    XeonStickGroup: () => ctx.reply('❌ Ye command sirf group mein use ho sakta hai!'),
  };
}

module.exports = buildHiraContext;
