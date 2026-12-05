'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('⏳');
  try {
    const n=Math.floor(Math.random()*100)+1; await ctx.reply('🎯 *Guess 1-100!*\n\n_Reply with your guess!_ (Answer: ' + n + ')');
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'guess', aliases: [], execute };
