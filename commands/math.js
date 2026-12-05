'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('⏳');
  try {
    const a=Math.floor(Math.random()*50)+1,b=Math.floor(Math.random()*50)+1,ops=['+','-','×'],op=ops[Math.floor(Math.random()*3)]; await ctx.reply('🧮 *Math!*\n\n*' + a + ' ' + op + ' ' + b + ' = ?*');
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'math', aliases: [], execute };
