'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'animequote',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup } = buildHiraContext(ctx);
    try {
 {
  try {
    const res = await fetch('https://some-random-api.com/animu/quote');
    if (!res.ok) throw await res.text()
    const json = await res.json()
    const { sentence, character, anime } = json
    const message = `${themeemoji}Quote\n${sentence}\n\n${themeemoji}Character: \`\`\`${character}\`\`\`\n${themeemoji}Anime: \`\`\`${anime}\`\`\`\n`
	    await XeonBotInc.sendMessage(m.chat, { text: message }, { quoted: m })
  } catch (error) {
    console.error(error)
  }
  }
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
