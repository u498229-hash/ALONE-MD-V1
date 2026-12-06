/**
 * SetMenuImage Command - Owner only
 * Set/change the menu image by replying to an image or sticker
 */

/**
 * SetMenuImage Command - Owner only
 * Set/change the menu image by replying to an image
 * Structure: ALONE MD BOT (Web2Apk)
 */

'use strict';

const fs   = require('fs');
const path = require('path');
const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const config = require('../config/config');

const execute = async (ctx) => {
  const { sock, msg, from, sender, react } = ctx;

  if (!ctx.isOwner) {
    return ctx.reply('❌ Sirf *Owner* is command ko use kar sakta hai!');
  }

  const ctx2   = msg.message?.extendedTextMessage?.contextInfo;
  const quoted = ctx2?.quotedMessage;

  if (!quoted) {
    return ctx.reply('📷 Kisi *image* ko reply karo aur .setmenuimage likho.');
  }

  if (!quoted.imageMessage) {
    return ctx.reply('❌ Reply sirf *image* pe karo — sticker ya video nahi.');
  }

  await react('⏳');

  try {
    const targetMsg = {
      key: {
        remoteJid:   from,
        id:          ctx2.stanzaId,
        participant: ctx2.participant,
      },
      message: quoted,
    };

    const buffer = await downloadMediaMessage(
      targetMsg, 'buffer', {},
      { logger: undefined, reuploadRequest: sock.updateMediaMessage }
    );

    if (!buffer) return ctx.reply('❌ Image download nahi hui. Dobara try karo.');

    const savePath = path.resolve(config.assets.menuImage);
    fs.writeFileSync(savePath, buffer);

    await react('✅');
    await ctx.reply('✅ *Menu image update ho gayi!*\n\n.menu se check karo.');

  } catch (err) {
    await react('❌');
    await ctx.reply(`❌ Error: ${err.message}`);
  }
};

module.exports = {
  name:    'setmenuimage',
  aliases: ['setmenuimg', 'changemenuimage'],
  execute,
  run: execute
};




