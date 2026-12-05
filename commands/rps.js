'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('⏳');
  try {
    const c = ['🪨 Rock','📄 Paper','✂️ Scissors']; await ctx.reply('🎮 *RPS*\n\nBot: *' + c[Math.floor(Math.random()*3)] + '*\n\nReply: rock/paper/scissors');
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'rps', aliases: [], execute };
