'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .multicoloredneon YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    const neons = ['🟥','🟧','🟨','🟩','🟦','🟪'];
    const chars = text.toUpperCase().split('');
    const colored = chars.map((c, i) => neons[i % neons.length] + c).join(' ');
    return `💡 *MULTICOLORED NEON* 💡\n\n${colored}\n\n` +
           `💡 ━━━━━━━━━━━━━━ 💡`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'multicoloredneon', aliases: [], execute };
