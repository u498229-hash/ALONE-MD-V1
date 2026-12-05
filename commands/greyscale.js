'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  await react('⏳');
  try {
    const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (!quoted?.imageMessage && !msg.message?.imageMessage) return ctx.reply('❌ Image reply karo!');
    await sock.sendMessage(from, { text: '🎨 *.greyscale*\n\n⚠️ Ye feature abhi available nahi hai.\nAPI band ho gayi hai.' }, { quoted: msg });
    await react('❌');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'greyscale', aliases: [], execute };
