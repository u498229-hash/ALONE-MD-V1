'use strict';

const MAX_INPUT_CHARS = 6000;
const USAGE = 'Usage: .base64 encode <text>\n       .base64 decode <base64-text>';

function decodeUtf8Base64(value) {
  const clean = value.replace(/\s+/g, '');
  if (!clean || !/^[A-Za-z0-9+/]*={0,2}$/.test(clean)) return null;
  if (clean.length % 4 === 1) return null;
  if (clean.includes('=') && clean.length % 4 !== 0) return null;

  const unpadded = clean.replace(/=+$/, '');
  const buffer = Buffer.from(clean, 'base64');
  if (buffer.toString('base64').replace(/=+$/, '') !== unpadded) return null;
  const text = buffer.toString('utf8');
  if (!Buffer.from(text, 'utf8').equals(buffer)) return null;
  return text;
}

async function execute(ctx) {
  const args = ctx.args || [];
  const mode = String(args[0] || '').toLowerCase();
  const text = args.slice(1).join(' ');
  if (!['encode', 'enc', 'decode', 'dec'].includes(mode) || !text) return ctx.reply(USAGE);
  if (text.length > MAX_INPUT_CHARS) return ctx.reply(`Input is too long. Maximum: ${MAX_INPUT_CHARS} characters.`);

  if (mode === 'encode' || mode === 'enc') {
    return ctx.reply(`Base64 (encoded):\n${Buffer.from(text, 'utf8').toString('base64')}`);
  }

  const decoded = decodeUtf8Base64(text);
  if (decoded === null) return ctx.reply('Invalid Base64 or the decoded data is not valid UTF-8 text.');
  return ctx.reply(`Base64 (decoded):\n${decoded}`);
}

module.exports = {
  name: 'base64',
  aliases: ['b64'],
  category: 'utility',
  description: 'Encode or decode UTF-8 text as Base64',
  usage: '.base64 encode|decode <text>',
  execute,
  decodeUtf8Base64,
};
