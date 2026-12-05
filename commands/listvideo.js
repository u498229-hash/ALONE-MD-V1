'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'listvideo',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup, VideoXeon } = buildHiraContext(ctx);
    try {
{
let teks = '┌──⭓「 *Video List* 」\n│\n'
for (let x of VideoXeon) {
teks += `│⭔ ${x}\n`
}
teks += `│\n└────────────⭓\n\n*Totally there are : ${VideoXeon.length}*`
reply(teks)
}
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
