'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'wikimedia',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup } = buildHiraContext(ctx);
    try {
 {
                if (!text) return reply('Enter Query Title')
                await XeonStickWait()
		let { wikimedia } = require('./lib/scraper')
				const anumedia = await wikimedia(text)
				if (!anumedia.length) return reply('❌ No Wikimedia images found for that search.')
				const result = pickRandom(anumedia)
				await XeonBotInc.sendMessage(m.chat, {caption: `${themeemoji} Title : ${result.title}\n${themeemoji} Source : ${result.source}\n${themeemoji} Media Url : ${result.image}`, image: { url: result.image }} , { quoted: m })
            }
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
