'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .pixelglitch YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    const chars = text.toUpperCase().split('');
    return `👾 *PIXEL GLITCH* 👾\n\n` +
           `[${chars.join('][')}]\n\n` +
           `█▓▒░ PIXEL ░▒▓█`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'pixelglitch', aliases: [], execute };
