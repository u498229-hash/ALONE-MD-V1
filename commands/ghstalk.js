'use strict';
const axios = require('axios');
const execute = async (ctx) => {
  const { react } = ctx;
  const args = ctx.args || [];
  const q = args[0];
  if (!q) return ctx.reply('❌ Username do!\nUsage: .ghstalk <username>');
  await react('⏳');
  try {
    const res = await axios.get('https://api.github.com/users/' + q, {timeout:10000}); const d = res.data; await ctx.reply('🐙 *GitHub*\n\n👤 ' + d.name + '\n👥 Followers: ' + d.followers + '\n📦 Repos: ' + d.public_repos);
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'ghstalk', aliases: [], execute };
