/**
 * Media Extra Commands
 * togif, toonce, tovn, toaudio, volaudio, volvideo, emojimix2
 * BY UZAIR
 */
'use strict';
const { exec } = require('child_process');
const fs = require('fs');
const axios = require('axios');

const makeBox = (title, content) =>
  `╭─  ${title}  ─╮\n${content.split('\n').map(l => `│ ${l}`).join('\n')}\n╰──────────────╯\n\n        *BY UZAIR*`;

module.exports = {
  name: 'togif',
  aliases: ['toonce','toviewonce','tovn','toptt','toaudio','toaud','volaudio','volvideo','emojimix2'],
  category: 'media',
  description: '🎬 Media conversion commands',
  usage: '.togif / .toonce / .tovn / .toaudio / .volaudio 10 / .volvideo 10 / .emojimix2 😅',

  async execute(sock, msg, args, extra) {
    const { reply, react } = extra;
    const from = msg.key.remoteJid;
    const command = msg.body?.split(' ')[0].replace(/^[^a-zA-Z0-9]/, '').toLowerCase();
    const quoted = msg.quoted || null;
    const mime = quoted?.mimetype || '';
    const text = args.join(' ');

    // ── togif ──
    if (command === 'togif') {
      if (!quoted || !/webp/.test(mime)) return reply(makeBox('TOGIF', '❌ Reply sticker with .togif'));
      await react('⏳');
      try {
        let media = await sock.downloadAndSaveMediaMessage(quoted);
        let webpToMp4 = await webp2mp4File(media);
        await sock.sendMessage(from, { video: { url: webpToMp4.result }, gifPlayback: true, caption: '✅ Sticker → GIF' }, { quoted: msg });
        fs.unlinkSync(media);
        await react('✅');
      } catch(e) { reply(makeBox('❌ ERROR', e.message)); }
    }

    // ── toonce ──
    else if (command === 'toonce' || command === 'toviewonce') {
      if (!quoted) return reply(makeBox('TOONCE', '❌ Reply Image/Video with .toonce'));
      await react('⏳');
      if (/image/.test(mime)) {
        let saved = await sock.downloadAndSaveMediaMessage(quoted);
        await sock.sendMessage(from, { image: { url: saved }, caption: '👁️ View Once', viewOnce: true }, { quoted: msg });
      } else if (/video/.test(mime)) {
        let saved = await sock.downloadAndSaveMediaMessage(quoted);
        await sock.sendMessage(from, { video: { url: saved }, caption: '👁️ View Once', viewOnce: true }, { quoted: msg });
      } else return reply(makeBox('❌', 'Reply Image or Video!'));
      await react('✅');
    }

    // ── tovn ──
    else if (command === 'tovn' || command === 'toptt') {
      if (!quoted || (!/video/.test(mime) && !/audio/.test(mime)))
        return reply(makeBox('TOVN', '❌ Reply Video/Audio with .tovn'));
      await react('⏳');
      try {
        let media = await sock.downloadMediaMessage(quoted);
        let { toPTT } = require('./lib/converter');
        let audio = await toPTT(media, 'mp4');
        await sock.sendMessage(from, { audio, mimetype: 'audio/mpeg', ptt: true }, { quoted: msg });
        await react('✅');
      } catch(e) { reply(makeBox('❌ ERROR', e.message)); }
    }

    // ── toaudio ──
    else if (command === 'toaudio' || command === 'toaud') {
      if (!quoted || (!/video/.test(mime) && !/audio/.test(mime)))
        return reply(makeBox('TOAUDIO', '❌ Reply Video/Audio with .toaudio'));
      await react('⏳');
      try {
        let media = await sock.downloadMediaMessage(quoted);
        let audio = await toAudio(media, 'mp4');
        await sock.sendMessage(from, { audio, mimetype: 'audio/mpeg' }, { quoted: msg });
        await react('✅');
      } catch(e) { reply(makeBox('❌ ERROR', e.message)); }
    }

    // ── volaudio ──
    else if (command === 'volaudio') {
      if (!args[0]) return reply(makeBox('VOLAUDIO', '❌ Example: .volaudio 10'));
      await react('⏳');
      let media = await sock.downloadAndSaveMediaMessage(quoted, 'volume');
      let out = `./temp_va_${Date.now()}.mp3`;
      exec(`ffmpeg -i ${media} -filter:a volume=${args[0]} ${out}`, (err) => {
        fs.unlinkSync(media);
        if (err) return reply(makeBox('❌', 'FFmpeg error!'));
        sock.sendMessage(from, { audio: fs.readFileSync(out), mimetype: 'audio/mp4', ptt: true }, { quoted: msg });
        fs.unlinkSync(out);
      });
    }

    // ── volvideo ──
    else if (command === 'volvideo') {
      if (!args[0]) return reply(makeBox('VOLVIDEO', '❌ Example: .volvideo 10'));
      await react('⏳');
      let media = await sock.downloadAndSaveMediaMessage(quoted, 'volume');
      let out = `./temp_vv_${Date.now()}.mp4`;
      exec(`ffmpeg -i ${media} -filter:a volume=${args[0]} ${out}`, (err) => {
        fs.unlinkSync(media);
        if (err) return reply(makeBox('❌', 'FFmpeg error!'));
        sock.sendMessage(from, { video: fs.readFileSync(out), mimetype: 'video/mp4' }, { quoted: msg });
        fs.unlinkSync(out);
      });
    }

    // ── emojimix2 ──
    else if (command === 'emojimix2') {
      if (!text) return reply(makeBox('EMOJIMIX2', '❌ Example: .emojimix2 😅'));
      await react('⏳');
      try {
        let res = await axios.get(`https://tenor.googleapis.com/v2/featured?key=AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ&contentfilter=high&media_filter=png_transparent&component=proactive&collection=emoji_kitchen_v5&q=${encodeURIComponent(text)}`);
        for (let item of res.data.results) {
          await sock.sendImageAsSticker(from, item.url, msg, { packname: 'ALONE MD', author: 'Uzair' });
        }
        await react('✅');
      } catch(e) { reply(makeBox('❌ ERROR', e.message)); }
    }
  }
};
