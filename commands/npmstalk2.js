'use strict';
const axios = require('axios');
const execute = async (ctx) => {
  const { react } = ctx;
  const args = ctx.args || [];
  const q = args[0];
  if (!q) return ctx.reply('❌ Username do!\nUsage: .npmstalk2 <username>');
  await react('⏳');
  try {
    const res = await axios.get('https://registry.npmjs.org/' + q, {timeout:10000}); await ctx.reply('📦 *NPM v2*\n\n' + JSON.stringify(res.data['dist-tags'],null,2));
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'npmstalk2', aliases: [], execute };
