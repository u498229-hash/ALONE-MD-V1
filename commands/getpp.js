'use strict';

const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const number = args[0]?.replace(/[^0-9]/g, '');

  if (!number) return ctx.reply('❌ *Number do!*\nUsage: .getpp 923001234567');

  await react('⏳');

  try {
    const jid = number + '@s.whatsapp.net';
    const ppUrl = await sock.profilePictureUrl(jid, 'image');

    const response = await fetch(ppUrl);
    const buffer = Buffer.from(await response.arrayBuffer());

    await sock.sendMessage(from, {
      image: buffer,
      caption: `📸 *Profile Picture*\n📞 +${number}`
    }, { quoted: msg });

    await react('✅');
  } catch (e) {
    await react('❌');
    await ctx.reply('❌ *PP nahi mili!*\n_Number contacts mein nahi hai ya PP private hai_');
  }
};

module.exports = { name: 'getpp', aliases: ['pp'], execute };
