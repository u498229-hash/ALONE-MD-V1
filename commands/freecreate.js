'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .freecreate YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    return `🎨 *FREE CREATE* 🎨\n\n` +
           `🖌️ ${text} 🖌️\n\n` +
           `Created with ❤️`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'freecreate', aliases: [], execute };
