'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('⏳');
  try {
    const f=['Mario was first called Jumpman','Pac-Man was released in 1980','Tetris was created in 1984'][Math.floor(Math.random()*3)]; await ctx.reply('🎮 *Game Fact!*\n\n' + f);
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'gamefact', aliases: [], execute };
