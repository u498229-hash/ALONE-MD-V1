'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'ringtone',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup } = buildHiraContext(ctx);
    try {
 {
		if (!text) return reply(`Example : ${prefix + command} black rover`)
		const { ringtone } = require('./lib/scraper')
		const results = await ringtone(text)
		if (!results.length) return reply('❌ No short ringtone previews were found for that search.')
		const result = pickRandom(results)
		await XeonBotInc.sendMessage(m.chat, { audio: { url: result.audio }, fileName: `${result.title}.mp3`, mimetype: 'audio/mpeg' }, { quoted: m })
	    }
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
