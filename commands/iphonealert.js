'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Message do!\nUsage: .iphonealert YourMessage');
  await react('⏳');
  try {
    const reply = `📱 *iPhone Alert*

╔════════════════╗
║    🍎 iPhone      ║
╠════════════════╣
║                          ║
║  ${text.substring(0,16).padEnd(16)}  ║
║                          ║
╠════════════════╣
║   [Cancel]  [OK]   ║
╚════════════════╝`;
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'iphonealert', aliases: [], execute };
