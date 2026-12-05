'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  const { react } = ctx;
  await react('⏳');
  try {
    const axios=require('axios'); const res=await axios.get('https://opentdb.com/api.php?amount=1&type=multiple',{timeout:10000}); const q=res.data.results[0]; await ctx.reply('❓ *Trivia!*\n\n*' + q.question + '*\n\nCategory: ' + q.category);
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'trivia', aliases: [], execute };
