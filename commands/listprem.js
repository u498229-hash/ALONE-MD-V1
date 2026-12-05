'use strict';
const buildHiraContext = require('../utils/hira/adapter');
const db = require('../database/db');

module.exports = {
  name: 'listprem',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, isOwner, XeonStickOwner } = buildHiraContext(ctx);
    try {
      if (!isOwner) return XeonStickOwner();
      const entries = db.getAllPremium(ctx.cleanBotNum);
      if (!entries.length) return reply('📋 No premium users are currently active.');
      const lines = entries.map(({ jid, expiresAt }) =>
        `• +${jid.split('@')[0]} — ${expiresAt === Number.MAX_SAFE_INTEGER ? 'Permanent' : new Date(expiresAt).toLocaleString()}`
      );
      return reply(`*------「 LIST PREMIUM 」------*\n\n${lines.join('\n')}`);
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
