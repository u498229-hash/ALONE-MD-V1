'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('⏳');
  try {
    await ctx.reply('🎮 *Tic Tac Toe*\n\n1|2|3\n-+-+-\n4|5|6\n-+-+-\n7|8|9\n\nReply number 1-9!');
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'tictactoe', aliases: [], execute };
