/**
 * Text Tools Commands
 * styletext, fliptext, ebinary, dbinary, obfuscate
 * BY UZAIR
 */
'use strict';

const makeBox = (title, content) =>
  `╭─  ${title}  ─╮\n${content.split('\n').map(l => `│ ${l}`).join('\n')}\n╰──────────────╯\n\n        *BY UZAIR*`;

module.exports = {
  name: 'styletext',
  aliases: ['style', 'fliptext', 'flip', 'ebinary', 'dbinary', 'obfuscate', 'obfus'],
  category: 'utility',
  description: '✨ Text tool commands',
  usage: '.styletext <text> | .fliptext <text> | .ebinary <text> | .dbinary <binary> | .obfuscate <code>',

  async execute(sock, msg, args, extra) {
    const { reply, react } = extra;
    const from = msg.key.remoteJid;
    const command = msg.body?.split(' ')[0].replace(/^[^a-zA-Z0-9]/, '').toLowerCase();
    const text = args.join(' ');

    // ── styletext ──
    if (command === 'styletext' || command === 'style') {
      if (!text) return reply(makeBox('STYLETEXT', '❌ Example: .styletext Hello World'));
      await react('⏳');
      try {
        let { styletext } = require('./lib/scraper');
        let anu = await styletext(text);
        let teks = `✨ Style Text: ${text}\n\n`;
        for (let i of anu) teks += `▸ ${i.name}: ${i.result}\n\n`;
        await reply(makeBox('✨ STYLE TEXT', teks));
        await react('✅');
      } catch(e) { reply(makeBox('❌ ERROR', 'Style fetch failed!')); }
    }

    // ── fliptext ──
    else if (command === 'fliptext' || command === 'flip') {
      if (!text) return reply(makeBox('FLIPTEXT', '❌ Example: .fliptext Hello'));
      let flipped = text.split('').reverse().join('');
      await reply(makeBox('🔄 FLIP TEXT', `Original : ${text}\nFlipped  : ${flipped}`));
    }

    // ── ebinary ──
    else if (command === 'ebinary') {
      if (!text) return reply(makeBox('EBINARY', '❌ Example: .ebinary Hello'));
      let binary = text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8,'0')).join(' ');
      await reply(makeBox('💻 TEXT → BINARY', `Text   : ${text}\nBinary :\n${binary}`));
    }

    // ── dbinary ──
    else if (command === 'dbinary') {
      if (!text) return reply(makeBox('DBINARY', '❌ Example: .dbinary 01001000 01101001'));
      try {
        let decoded = text.split(' ').map(b => String.fromCharCode(parseInt(b,2))).join('');
        await reply(makeBox('💻 BINARY → TEXT', `Binary  : ${text}\nDecoded : ${decoded}`));
      } catch(e) { reply(makeBox('❌', 'Invalid binary!')); }
    }

    // ── obfuscate ──
    else if (command === 'obfuscate' || command === 'obfus') {
      if (!text) return reply(makeBox('OBFUSCATE', '❌ Example: .obfuscate const x = 1'));
      await react('⏳');
      try {
        const JavaScriptObfuscator = require('javascript-obfuscator');
        let result = JavaScriptObfuscator.obfuscate(text, { compact: true, controlFlowFlattening: true });
        await reply(makeBox('🔒 OBFUSCATED', result.getObfuscatedCode()));
        await react('✅');
      } catch(e) { reply(makeBox('❌ ERROR', 'Invalid JS code!')); }
    }
  }
};
