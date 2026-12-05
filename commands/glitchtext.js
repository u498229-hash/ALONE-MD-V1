'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .glitchtext YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    const glitch = ['̷','̸','̵','̴','̶','̣','̤','̥'];
    const glitched = text.split('').map(c => c + glitch[Math.floor(Math.random()*glitch.length)]).join('');
    return `💀 *GLITCH TEXT* 💀\n\n${glitched}\n\n` +
           `E̷R̸R̵O̴R̶_̷4̸0̵4̴`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'glitchtext', aliases: [], execute };
