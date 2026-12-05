'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .caution YourText');
  await react('⏳');
  await sock.sendMessage(from, {
    text: '⚠️ *CAUTION* ⚠️\n\n' + '━'.repeat(20) + '\n\n⛔ ' + text + '\n\n' + '━'.repeat(20)
  }, { quoted: msg });
  await react('✅');
};
module.exports = { name: 'caution', aliases: [], execute };
