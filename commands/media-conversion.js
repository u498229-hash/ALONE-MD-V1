'use strict';

const { toPTT } = require('./lib/converter');
const { toAudio, toGifVideo, setVolume } = require('./lib/media-converter');

async function bestEffortReact(ctx, emoji) {
  try {
    if (typeof ctx.react === 'function') await ctx.react(emoji);
  } catch {
    // Reactions are optional and must not block media conversion.
  }
}

async function run(sock, msg, args, ctx) {
  const command = String(ctx.command || msg?.body || '').trim().split(/\s+/)[0]
    .replace(/^[^a-zA-Z0-9]/, '').toLowerCase();
  const quoted = msg?.quoted || ctx.quoted;
  const mime = String(quoted?.mimetype || '').toLowerCase();
  const from = ctx.from || msg?.key?.remoteJid;
  const reply = (text) => ctx.reply(String(text));

  if (command === 'toonce' || command === 'toviewonce') {
    if (!quoted || (!mime.startsWith('image/') && !mime.startsWith('video/'))) {
      return reply('Reply to an image or video with .toonce.');
    }
    try {
      const media = Buffer.from(await sock.downloadMediaMessage(quoted));
      const payload = mime.startsWith('image/')
        ? { image: media, mimetype: mime, caption: '👁️ View Once', viewOnce: true }
        : { video: media, mimetype: mime, caption: '👁️ View Once', viewOnce: true };
      await sock.sendMessage(from, payload, { quoted: msg });
      return undefined;
    } catch {
      return reply('❌ Could not create the view-once message. Check the replied media and try again.');
    }
  }

  if (!quoted) return reply(`Reply to the required media, then use .${command}.`);
  if (command === 'togif' && !mime.includes('webp')) return reply('Reply to an animated WebP sticker with .togif.');
  if ((command === 'tovn' || command === 'toptt' || command === 'toaudio' || command === 'toaud')
      && !mime.startsWith('audio/') && !mime.startsWith('video/')) {
    return reply('Reply to an audio or video file for this conversion.');
  }
  if (command === 'volaudio' && !mime.startsWith('audio/')) return reply('Reply to an audio file with .volaudio <0-10>.');
  if (command === 'volvideo' && !mime.startsWith('video/')) return reply('Reply to a video with .volvideo <0-10>.');

  const level = Number(args?.[0]);
  if ((command === 'volaudio' || command === 'volvideo')
      && (!args?.[0] || !Number.isFinite(level) || level < 0 || level > 10)) {
    return reply(`Usage: .${command} <0-10>`);
  }

  await bestEffortReact(ctx, '⏳');
  try {
    const media = Buffer.from(await sock.downloadMediaMessage(quoted));
    let payload;
    if (command === 'togif') {
      payload = { video: await toGifVideo(media), mimetype: 'video/mp4', gifPlayback: true, caption: '✅ Sticker → GIF' };
    } else if (command === 'tovn' || command === 'toptt') {
      payload = { audio: await toPTT(media), mimetype: 'audio/ogg; codecs=opus', ptt: true };
    } else if (command === 'toaudio' || command === 'toaud') {
      payload = { audio: await toAudio(media), mimetype: 'audio/mpeg' };
    } else if (command === 'volaudio') {
      payload = { audio: await setVolume(media, level, false), mimetype: 'audio/mpeg' };
    } else if (command === 'volvideo') {
      payload = { video: await setVolume(media, level, true), mimetype: 'video/mp4' };
    } else {
      return reply('❌ Unsupported media conversion command.');
    }

    await sock.sendMessage(from, payload, { quoted: msg });
    await bestEffortReact(ctx, '✅');
    return undefined;
  } catch {
    await bestEffortReact(ctx, '❌');
    return reply('❌ Media conversion failed. Check the replied file format and try again.');
  }
}

module.exports = { run };
