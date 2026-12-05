'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('⏳');
  try {
    const c=['🪨 Rock','📄 Paper','✂️ Scissors','🦎 Lizard','🖖 Spock']; await ctx.reply('🎮 *RPSLS*\n\nBot: *' + c[Math.floor(Math.random()*5)] + '*');
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'rpsls', aliases: [], execute };
