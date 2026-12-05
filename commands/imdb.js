/**
 * IMDB & Utils Commands
 * imdb, quoted, idgroup, checkaccount
 * BY UZAIR
 */
'use strict';
const axios = require('axios');

const makeBox = (title, content) =>
  `╭─  ${title}  ─╮\n${content.split('\n').map(l => `│ ${l}`).join('\n')}\n╰──────────────╯\n\n        *BY UZAIR*`;

module.exports = {
  name: 'imdb',
  aliases: ['quoted', 'idgroup', 'checkaccount'],
  category: 'utility',
  description: '🎬 IMDB & utility commands',
  usage: '.imdb <movie> | .quoted | .idgroup | .checkaccount <number>',

  async execute(sock, msg, args, extra) {
    const { reply, react } = extra;
    const from = msg.key.remoteJid;
    const sender = msg.key.participant || msg.key.remoteJid;
    const command = msg.body?.split(' ')[0].replace(/^[^a-zA-Z0-9]/, '').toLowerCase();
    const text = args.join(' ').trim();

    // ── imdb ──
    if (command === 'imdb') {
      if (!text) return reply(makeBox('IMDB', '❌ Example: .imdb Avengers'));
      await react('⏳');
      try {
        let res = await axios.get(`https://api.siputzx.my.id/api/s/imdb?q=${encodeURIComponent(text)}`);
        let d = res.data?.data;
        if (!d) return reply(makeBox('❌', 'Movie not found!'));
        let info = `🎬 Title   : ${d.title}\n📅 Year    : ${d.year || '-'}\n⭐ Rating  : ${d.rating || '-'}\n🎭 Genre   : ${d.genre || '-'}\n⏱️ Duration: ${d.duration || '-'}\n📝 Plot    : ${d.plot?.substring(0,150) || '-'}...`;
        await sock.sendMessage(from, {
          image: { url: d.poster },
          caption: makeBox('🎬 IMDB', info)
        }, { quoted: msg });
        await react('✅');
      } catch(e) {
        reply(makeBox('❌ ERROR', 'Could not fetch movie info!'));
      }
    }

    // ── quoted ──
    else if (command === 'quoted') {
      let q = msg.quoted;
      if (!q) return reply(makeBox('QUOTED', '❌ Reply to a message with .quoted'));
      let qText = q.text || q.caption || q.conversation || '[Media message]';
      let qSender = q.participant || q.remoteJid || 'Unknown';
      await reply(makeBox('💬 QUOTED MESSAGE', `From: @${qSender.split('@')[0]}\n\n${qText}`));
    }

    // ── idgroup ──
    else if (command === 'idgroup') {
      let isGroup = from.endsWith('@g.us');
      if (isGroup) {
        try {
          let meta = await sock.groupMetadata(from);
          await reply(makeBox('🆔 GROUP ID', `Name : ${meta.subject}\nID   : ${from}\nOwner: ${meta.owner || '-'}\nSize : ${meta.participants?.length} members`));
        } catch(e) {
          await reply(makeBox('🆔 GROUP ID', `ID: ${from}`));
        }
      } else {
        await reply(makeBox('🆔 CHAT ID', `Your JID: ${sender}\nChat ID : ${from}`));
      }
    }

    // ── checkaccount ──
    else if (command === 'checkaccount') {
      let number = text || sender;
      number = number.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
      await react('⏳');
      try {
        let [result] = await sock.onWhatsApp(number);
        let info = `📱 Number  : ${number.replace('@s.whatsapp.net','')}\n✅ WA      : ${result?.exists ? 'Active' : 'Not found'}\n🆔 JID     : ${result?.jid || '-'}`;
        await reply(makeBox('🔍 CHECK ACCOUNT', info));
        await react('✅');
      } catch(e) {
        reply(makeBox('❌ ERROR', 'Could not check account!'));
      }
    }
  }
};
