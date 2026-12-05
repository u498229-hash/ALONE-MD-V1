'use strict';
const fs = require('fs');
const path = require('path');
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'getsession',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup } = buildHiraContext(ctx);
    try {

                if (!isOwner) return XeonStickOwner()
                const sessionDir = path.resolve(process.cwd(), ctx.config?.sessions?.dir || './sessions', `session_${ctx.cleanBotNum}`)
                const credsPath = path.join(sessionDir, 'creds.json')
                if (!fs.existsSync(credsPath)) return reply('❌ Session credentials were not found.')
                await reply('Wait a moment, currently retrieving your session file')
                const sesi = fs.readFileSync(credsPath)
                await XeonBotInc.sendMessage(m.chat, {
                    document: sesi,
                    mimetype: 'application/json',
                    fileName: 'creds.json'
                }, {
                    quoted: m
                })
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
