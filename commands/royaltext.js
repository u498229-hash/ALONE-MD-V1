'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .royaltext YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    return `👑 *ROYAL TEXT* 👑\n\n` +
           `▬▬▬▬▬▬▬▬▬▬\n` +
           `  ${text.toUpperCase()}\n` +
           `▬▬▬▬▬▬▬▬▬▬\n\n` +
           `👑 Royal Edition 👑`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'royaltext', aliases: [], execute };
