'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('⏳');
  try {
    const w=['javascript','python','nodejs'][Math.floor(Math.random()*3)]; await ctx.reply('🎮 *Hangman!*\n\nWord: *' + w.replace(/./g,'_ ') + '*\nTries: 6');
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'hangman', aliases: [], execute };
