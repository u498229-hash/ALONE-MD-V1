'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .galaxywallpaper YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    return `🌌 *GALAXY WALLPAPER* 🌌\n\n` +
           `✨ ⋆ ˚｡⋆୨ ${text} ୧⋆｡˚ ⋆ ✨\n\n` +
           `🌠 ━━━━━━━━━━━━━━ 🌠`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'galaxywallpaper', aliases: [], execute };
