'use strict';
const axios = require('axios');
const execute = async (ctx) => {
  const { react } = ctx;
  const args = ctx.args || [];
  const q = args[0];
  if (!q) return ctx.reply('❌ Username do!\nUsage: .ffstalk <username>');
  await react('⏳');
  try {
    await ctx.reply('🎮 *Free Fire Stalk*\n\nUID: ' + q + '\n\nComing soon!');
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'ffstalk', aliases: [], execute };
