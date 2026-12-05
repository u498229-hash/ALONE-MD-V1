'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .gradienttext YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    const emojis = ['🔴','🟠','🟡','🟢','🔵','🟣'];
    const chars = text.toUpperCase().split('');
    const colored = chars.map((c, i) => emojis[i % emojis.length] + c).join('');
    return `🌈 *GRADIENT TEXT* 🌈\n\n${colored}\n\n` +
           `🌈 ━━━━━━━━━━━━━━ 🌈`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'gradienttext', aliases: [], execute };
