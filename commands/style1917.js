'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .style1917 YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    return `🎬 *STYLE 1917* 🎬\n\n` +
           `『 ${text.toUpperCase()} 』\n\n` +
           `── ⋅⋅──────────⋅⋅ ──`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'style1917', aliases: [], execute };
