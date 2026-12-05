'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('⏳');
  try {
    const q=[{q:'🍎🌲',a:'apple tree'},{q:'🌊🏄',a:'surfing'}][Math.floor(Math.random()*2)]; await ctx.reply('😀 *Emoji Quiz!*\n\n*' + q.q + '*\nAnswer: ||' + q.a + '||');
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'emojiquiz', aliases: [], execute };
