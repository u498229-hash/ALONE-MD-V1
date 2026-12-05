'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'style',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup } = buildHiraContext(ctx);
    try {
 {
				const { styletext } = require('./lib/scraper')
		if (!text) return reply('Enter Query text!')
					const anu = await styletext(text)
					let teks = `Style Text From ${text}\n\n`
					for (const i of anu) {
                    teks += `${themeemoji} *${i.name}* : ${i.result}\n\n`
                }
					await reply(teks)
	    }
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
