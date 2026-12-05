'use strict';

const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

function unwrapMessage(message) {
  let current = message || {};
  for (let i = 0; i < 5; i += 1) {
    const nested = current.ephemeralMessage?.message
      || current.viewOnceMessageV2?.message
      || current.viewOnceMessageV2Extension?.message
      || current.viewOnceMessage?.message;
    if (!nested) break;
    current = nested;
  }
  return current;
}

function getContextInfo(message) {
  const content = unwrapMessage(message);
  for (const value of Object.values(content)) {
    if (value?.contextInfo?.quotedMessage) return value.contextInfo;
  }
  return null;
}

function toBuffer(stream) {
  return (async () => {
    const chunks = [];
    for await (const chunk of stream) chunks.push(Buffer.from(chunk));
    return Buffer.concat(chunks);
  })();
}

function buildQuotedMessage(msg) {
  const info = getContextInfo(msg?.message);
  if (!info?.quotedMessage) return null;
  const message = unwrapMessage(info.quotedMessage);
  const type = Object.keys(message)[0];
  if (!type) return null;
  const mediaType = type.replace('Message', '').toLowerCase();
  const key = {
    remoteJid: msg.key?.remoteJid,
    id: info.stanzaId,
    participant: info.participant,
    fromMe: false,
  };
  const media = message[type];
  const text = message.conversation
    || message.extendedTextMessage?.text
    || media?.caption
    || '';
  return Object.assign({}, message, {
    type,
    mtype: type,
    message,
    key,
    id: info.stanzaId,
    text,
    mimetype: media?.mimetype,
    fileName: media?.fileName,
    fakeObj: { key, message, participant: info.participant },
    async download() {
      if (!/^(image|video|audio|document|sticker)Message$/.test(type)) {
        throw new Error('The replied-to message does not contain downloadable media.');
      }
      return toBuffer(await downloadContentFromMessage(media, mediaType));
    },
  });
}

module.exports = { buildQuotedMessage, getContextInfo, unwrapMessage };
