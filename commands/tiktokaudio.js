'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'tiktokaudio',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup } = buildHiraContext(ctx);
    try {
{
if (!q) return reply( `Example : ${prefix + command} link`)
if (!q.includes('tiktok')) return reply(`Link Invalid!!`)
const data = await require('./lib/tiktok').Tiktok(q)
await XeonBotInc.sendMessage(m.chat, { audio: { url: data.audio }, mimetype: 'audio/mpeg', ptt: false }, { quoted: m })
}
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
