'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .blackpinkstyle YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    return `🖤💗 *BLACKPINK* 💗🖤\n\n` +
           `🎵 ${text} 🎵\n\n` +
           `B̲L̲A̲C̲K̲P̲I̲N̲K̲`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'blackpinkstyle', aliases: [], execute };
