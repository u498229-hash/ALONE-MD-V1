'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .nokia YourText');
  await react('⏳');
  await sock.sendMessage(from, {
    text: '📱 *Nokia Message*\n\n' + '▄'.repeat(15) + '\n|               |\n| ' + text.padEnd(13) + ' |\n|               |\n' + '▀'.repeat(15)
  }, { quoted: msg });
  await react('✅');
};
module.exports = { name: 'nokia', aliases: [], execute };
