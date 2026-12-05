'use strict';

module.exports = {
  name: 'stopjadibot',
  aliases: [],
  category: 'hira',
  description: 'Check child-bot session availability.',
  ownerOnly: true,
  async execute(ctx) {
    if (!ctx.isOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
    return ctx.reply('ℹ️ Is build mein child-bot/jadibot session manager maujood nahi hai. Aapka main WhatsApp session is command se disconnect nahi hua.');
  },
};
