'use strict';
const axios = require('axios');
const execute = async (ctx) => {
  const { react } = ctx;
  const args = ctx.args || [];
  const q = args[0];
  if (!q) return ctx.reply('❌ Username do!\nUsage: .npmstalk <username>');
  await react('⏳');
  try {
    const res = await axios.get('https://registry.npmjs.org/' + q, {timeout:10000}); const d = res.data; await ctx.reply('📦 *NPM*\n\n📛 ' + d.name + '\n📝 ' + (d.description||'N/A') + '\n🏷️ v' + (d['dist-tags']?.latest||'N/A'));
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'npmstalk', aliases: [], execute };
