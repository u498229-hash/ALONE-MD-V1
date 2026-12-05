'use strict';
const buildHiraContext = require('../utils/hira/adapter');
const config = require('../config/config');

module.exports = {
  name: 'buypremium',
  aliases: ["premiumuser"],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply } = buildHiraContext(ctx);
    try {
      const number = String(config.ownerNumber || '').replace(/[^0-9]/g, '');
      if (!number) return reply('Please contact the bot owner to ask about premium access.');
      return reply(`👋 Want to buy premium? Contact the owner: https://wa.me/${number}`);
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
