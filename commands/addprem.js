'use strict';
const buildHiraContext = require('../utils/hira/adapter');
const db = require('../database/db');

function durationMs(value) {
  if (/^permanent$/i.test(value)) return Number.MAX_SAFE_INTEGER;
  const match = /^([1-9]\d*)([smhdw])$/i.exec(value || '');
  if (!match) return null;
  const units = { s: 1000, m: 60000, h: 3600000, d: 86400000, w: 604800000 };
  return Number(match[1]) * units[match[2].toLowerCase()];
}

module.exports = {
  name: 'addprem',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, m, isOwner, args, prefix, command, XeonStickOwner } = buildHiraContext(ctx);
    try {
      if (!isOwner) return XeonStickOwner();
      if (args.length < 2) return reply(`Usage: ${prefix}${command} @tag <time>\nExample: ${prefix}${command} 923001234567 30d\nTime: 30m, 12h, 7d, 2w or permanent`);
      const expiresIn = durationMs(args[args.length - 1]);
      if (!expiresIn) return reply('❌ Invalid duration. Use 30m, 12h, 7d, 2w or permanent.');
      const targets = m.mentionedJid.length
        ? m.mentionedJid
        : [`${args[0].replace(/[^0-9]/g, '')}@s.whatsapp.net`];
      if (!targets.length || targets.some(jid => !/^\d{7,15}@s\.whatsapp\.net$/.test(jid))) {
        return reply('❌ Please mention a user or provide a valid phone number with country code.');
      }
      const expiresAt = expiresIn === Number.MAX_SAFE_INTEGER ? expiresIn : Date.now() + expiresIn;
      for (const jid of targets) db.setPremium(jid, expiresAt, ctx.cleanBotNum);
      return reply(`✅ Premium enabled for ${targets.map(jid => `@${jid.split('@')[0]}`).join(', ')} until ${expiresAt === Number.MAX_SAFE_INTEGER ? 'permanently' : new Date(expiresAt).toLocaleString()}.`);
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
