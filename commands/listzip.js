'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'listzip',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup, ZipXeon } = buildHiraContext(ctx);
    try {
 {

let teksooooo = '┌──⭓「 *ZIP LIST* 」\n│\n'
for (let x of ZipXeon) {
teksooooo += `│⭔ ${x}\n`
}
teksooooo += `│\n└────────────⭓\n\n*Total : ${ZipXeon.length}*`
reply(teksooooo)
}
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
