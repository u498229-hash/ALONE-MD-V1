'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('⏳');
  try {
    const r = Math.random() > 0.5 ? '🪙 HEADS' : '🪙 TAILS'; await ctx.reply('*Coin Flip!*\n\nResult: *' + r + '*');
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'coin', aliases: [], execute };
