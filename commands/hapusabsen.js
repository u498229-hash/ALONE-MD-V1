'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'hapusabsen',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup } = buildHiraContext(ctx);
    try {
 {
if (!isGroup) return reply('Hanya Di Group')
    const chatId = m.chat;
    if (absenData[chatId] && absenData[chatId].admin === m.sender) {
      
        delete absenData[chatId];
        
        reply('Proses absen telah dihapus!');
    } else {
        throw 'Anda tidak memiliki izin untuk menghapus proses absen!';
    }
}
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
