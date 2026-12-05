'use strict';

const execute = async (ctx) => {
  const { sock, from, msg, react, isGroup, isAdmin, isBotAdmin } = ctx;

  // Group check
  if (!isGroup) return ctx.reply('❌ *Ye command sirf group mein use hoti hai!*');

  // Admin check
  if (!isAdmin) return ctx.reply('❌ *Sirf group admin ye command use kar sakta hai!*');

  // Bot admin check
  if (!isBotAdmin) return ctx.reply('❌ *Pehle bot ko admin banao!*');

  await react('⏳');

  try {
    const groupMeta = await sock.groupMetadata(from);
    const botId = sock.user.id.replace(/:.*@/, '@');

    // Sender ka number
    const senderId = msg.key.participant || msg.key.remoteJid;

    // Sirf normal members ko kick karo (admins aur bot ko nahi)
    const members = groupMeta.participants.filter(p => {
      const isBot = p.id === botId;
      const isSender = p.id === senderId;
      const isParticipantAdmin = p.admin === 'admin' || p.admin === 'superadmin';
      return !isBot && !isSender && !isParticipantAdmin;
    });

    if (members.length === 0) {
      return ctx.reply('❌ *Koi normal member nahi hai group mein!*');
    }

    await ctx.reply(`⚠️ *Kick All Start!*\n👥 *${members.length} members* remove ho rahe hain...`);

    let kicked = 0;
    let failed = 0;

    for (const member of members) {
      try {
        await sock.groupParticipantsUpdate(from, [member.id], 'remove');
        kicked++;
        // Thoda delay taake WhatsApp ban na kare
        await new Promise(r => setTimeout(r, 500));
      } catch {
        failed++;
      }
    }

    await sock.sendMessage(from, {
      text: `✅ *Kick All Complete!*\n\n👢 *Kicked:* ${kicked}\n❌ *Failed:* ${failed}`
    }, { quoted: msg });

    await react('✅');

  } catch (e) {
    await react('❌');
    await ctx.reply('❌ *Error aaya!*\n_' + e.message + '_');
  }
};

module.exports = { name: 'kickall', aliases: ['kick@all'], execute };
