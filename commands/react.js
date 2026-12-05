'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'react',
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
	                const emoji = args[0]
	                if (!emoji) return reply(`Usage: ${prefix}${command} <emoji> (reply to a message)`)
	                const targetKey = m.quoted?.key || m.key
	                await XeonBotInc.sendMessage(m.chat, { react: { text: emoji, key: targetKey } })
            }
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
