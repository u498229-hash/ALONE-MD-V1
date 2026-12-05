'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .logomaker YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    return `🎨 *LOGO MAKER* 🎨\n\n` +
           `┌─────────────────┐\n` +
           `│  ★ ${text.toUpperCase().padEnd(12)} ★  │\n` +
           `└─────────────────┘`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'logomaker', aliases: [], execute };
