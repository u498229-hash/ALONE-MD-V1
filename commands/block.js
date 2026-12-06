'use strict';

const getTargetJid = (ctx) => {
  const message = ctx.msg?.message || {};
  const context = message.extendedTextMessage?.contextInfo ||
    message.imageMessage?.contextInfo ||
    message.videoMessage?.contextInfo || {};
  const mention = context.mentionedJid?.[0];
  const quoted = context.quotedMessage
    ? (context.participant || (!ctx.isGroup ? ctx.from : null))
    : null;
  const jid = mention || quoted;

  if (jid) {
    if (jid.endsWith('@s.whatsapp.net')) {
      const user = jid.split('@')[0].split(':')[0];
      return `${user}@s.whatsapp.net`;
    }
    return null;
  }

  const digits = (ctx.args?.[0] || '').replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return null;
  return `${digits}@s.whatsapp.net`;
};

const execute = async (ctx) => {
  if (!ctx.isOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');

  const action = ctx.command === 'unblock' ? 'unblock' : 'block';
  const target = getTargetJid(ctx);
  if (!target) {
    return ctx.reply(
      `❌ ${action === 'block' ? 'Block' : 'Unblock'} karne ke liye number, mention, ya group message ka reply dein.\n` +
      `Usage: .${action} <country-code ke sath number>`
    );
  }

  if (typeof ctx.sock?.updateBlockStatus !== 'function') {
    return ctx.reply('❌ Is WhatsApp connection mein block/unblock function available nahi hai.');
  }

  try {
    await ctx.sock.updateBlockStatus(target, action);
    return ctx.reply(`✅ ${action === 'block' ? 'Blocked' : 'Unblocked'}: ${target.split('@')[0]}`);
  } catch {
    return ctx.reply(`❌ WhatsApp ${action} request fail hui. Number/JID check karke dobara try karein.`);
  }
};

module.exports = {
  name: 'block',
  aliases: ['unblock'],
  ownerOnly: true,
  category: 'owner',
  description: 'Block or unblock a WhatsApp contact',
  usage: '.block <number> | .unblock <number>',
  execute,
  getTargetJid,
};
