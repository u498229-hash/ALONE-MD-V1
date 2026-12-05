'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('⏳');
  try {
    const r = Math.floor(Math.random()*6)+1; const e = ['⚀','⚁','⚂','⚃','⚄','⚅']; await ctx.reply('🎲 *Dice Roll!*\n\nResult: ' + e[r-1] + ' *' + r + '*');
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'dice', aliases: [], execute };
