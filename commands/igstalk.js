'use strict';
const axios = require('axios');
const execute = async (ctx) => {
  const { react } = ctx;
  const args = ctx.args || [];
  const q = args[0];
  if (!q) return ctx.reply('❌ Username do!\nUsage: .igstalk <username>');
  await react('⏳');
  try {
    const res = await axios.get('https://api.agatz.xyz/api/igstalk?url=' + q, { timeout: 10000 });
    const d = res.data?.data;
    if (!d) return ctx.reply('❌ User nahi mila!\n_Private account ya username galat hai_');
    await ctx.reply(
      '📸 *Instagram Stalk*\n\n' +
      '👤 Name: ' + (d.full_name || 'N/A') + '\n' +
      '🆔 Username: @' + (d.username || q) + '\n' +
      '📝 Bio: ' + (d.biography || 'N/A') + '\n' +
      '👥 Followers: ' + (d.edge_followed_by?.count || d.followers || 'N/A') + '\n' +
      '➡️ Following: ' + (d.edge_follow?.count || d.following || 'N/A') + '\n' +
      '📌 Posts: ' + (d.edge_owner_to_timeline_media?.count || d.posts || 'N/A') + '\n' +
      '🔒 Private: ' + (d.is_private ? 'Yes' : 'No')
    );
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!\n_' + e.message + '_'); }
};
module.exports = { name: 'igstalk', aliases: [], execute };
