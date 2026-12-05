'use strict';
const buildHiraContext = require('../utils/hira/adapter');
const db = require('../database/db');

module.exports = {
  name: 'autoswview',
  aliases: ["autostatusview"],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, args, command, isOwner, XeonStickOwner } = buildHiraContext(ctx);
    try {
      if (!isOwner) return XeonStickOwner();
      const option = (args[0] || '').toLowerCase();
      if (!['on', 'off'].includes(option)) return reply(`Usage: ${command} on/off`);
      db.setSetting('autoswview', option === 'on', ctx.cleanBotNum);
      return reply(`✅ ${command} ${option === 'on' ? 'enabled' : 'disabled'}.`);
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
