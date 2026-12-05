'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .blackpinklogo YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    return `🖤💗 *BLACKPINK STYLE* 💗🖤\n\n` +
           `╔══════════════╗\n` +
           `║  ${text.toUpperCase().padEnd(12)}  ║\n` +
           `╚══════════════╝\n\n` +
           `🖤 *BLACKPINK IN YOUR AREA* 💗`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'blackpinklogo', aliases: [], execute };
