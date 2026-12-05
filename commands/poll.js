'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'poll',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup } = buildHiraContext(ctx);
    try {
 {
	if (!isOwner) return XeonStickOwner()
	            const [poll, opt] = text.split('|').map(value => value.trim())
	            const options = (opt || '').split(',').map(value => value.trim()).filter(Boolean)
	            if (!poll || options.length < 2) return reply(`Provide a question and at least two options.\nExample: ${prefix}poll Best color?|Blue,Green,Red`)
	            await XeonBotInc.sendMessage(m.chat, {
                poll: {
                    name: poll,
                    values: options
                }
            })
        }
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
