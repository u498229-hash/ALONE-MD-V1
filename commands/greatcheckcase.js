'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('🏆');
  const name = ctx.msg.pushName || ctx.sender.split('@')[0];
  const pct = Math.floor(Math.random()*101);
  const bar = '█'.repeat(Math.floor(pct/10)) + '░'.repeat(10-Math.floor(pct/10));
  await ctx.reply('🏆 *GREAT CHECK*\n\n👤 User: *' + name + '*\n\n' + bar + '\n\n📊 Result: *' + pct + '% GREAT!*');
};
module.exports = { name: 'greatcheckcase', aliases: [], execute };
