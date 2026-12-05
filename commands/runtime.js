'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'runtime',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup } = buildHiraContext(ctx);
    try {
 {
            	let lowq = `*The Bot Has Been Online For:*\n*${runtime(process.uptime())}*`
                reply(lowq)
            	}
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
