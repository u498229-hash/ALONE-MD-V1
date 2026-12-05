'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .makingon YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    return `🔧 *MAKING ON* 🔧\n\n` +
           `⚙️ Processing: ${text}\n` +
           `[██████████] 100%\n\n` +
           `✅ Done!`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'makingon', aliases: [], execute };
