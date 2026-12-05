'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .justinbieber Hello World!');
  await react('⏳');
  try {
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const date = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const likes = Math.floor(Math.random() * 50000) + 1000;
    const retweets = Math.floor(Math.random() * 10000) + 100;
    const reply = `🎵 *Justin Bieber*
@justinbieber · Twitter

${text}

🕐 ${time} · ${date}
━━━━━━━━━━━━━━
❤️ ${likes.toLocaleString()}   🔁 ${retweets.toLocaleString()}   💬 ${Math.floor(Math.random()*1000)}`;
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'justinbieber', aliases: [], execute };
