'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');
const ffmpegPath = require('ffmpeg-static');
const sharp = require('sharp');
const mediaCommands = require('../commands/media-conversion');

const projectRoot = path.resolve(__dirname, '..');

function makeContext(command, quoted, args = []) {
  const sent = [];
  const replies = [];
  const msg = { key: { id: 'media-test' }, quoted };
  const ctx = {
    command,
    args,
    from: '12025550123@s.whatsapp.net',
    msg,
    quoted,
    react: async () => {},
    reply: async (text) => replies.push(String(text)),
    sock: null,
  };
  const sock = {
    downloadMediaMessage: async () => quoted.media,
    sendMessage: async (...values) => sent.push(values),
  };
  return { ctx, sock, msg, sent, replies };
}

function createWav() {
  const result = spawnSync(ffmpegPath, [
    '-hide_banner', '-loglevel', 'error',
    '-f', 'lavfi', '-i', 'sine=frequency=440:duration=0.15',
    '-f', 'wav', 'pipe:1',
  ], { maxBuffer: 2 * 1024 * 1024 });
  assert.equal(result.status, 0, result.stderr.toString('utf8'));
  return result.stdout;
}

test('handler routes all affected media-conversion aliases to the credential-free local module', () => {
  const handler = fs.readFileSync(path.join(projectRoot, 'handlers/messageHandler.js'), 'utf8');
  assert.ok(handler.includes("require('../commands/media-conversion')"));
  for (const alias of ['togif', 'toonce', 'toviewonce', 'tovn', 'toptt', 'toaudio', 'toaud', 'volaudio', 'volvideo']) {
    assert.ok(handler.includes(`case '${alias}'`), `.${alias} should have a direct local route`);
  }
});

test('toaudio converts replied audio locally and sends an MP3 buffer', async () => {
  const wav = createWav();
  const quoted = { mimetype: 'audio/wav', media: wav };
  const { ctx, sock, sent, replies, msg } = makeContext('toaudio', quoted);
  await mediaCommands.run(sock, msg, [], ctx);
  assert.equal(replies.length, 0);
  assert.equal(sent.length, 1);
  assert.ok(Buffer.isBuffer(sent[0][1].audio));
  assert.equal(sent[0][1].mimetype, 'audio/mpeg');
  assert.deepEqual(sent[0][2], { quoted: msg });
});

test('togif converts a replied WebP image to a GIF-playback MP4 buffer', async () => {
  const webp = await sharp({ create: { width: 48, height: 48, channels: 3, background: { r: 240, g: 30, b: 30 } } }).webp().toBuffer();
  const quoted = { mimetype: 'image/webp', media: webp };
  const { ctx, sock, sent, replies, msg } = makeContext('togif', quoted);
  await mediaCommands.run(sock, msg, [], ctx);
  assert.equal(replies.length, 0);
  assert.equal(sent.length, 1);
  assert.ok(Buffer.isBuffer(sent[0][1].video));
  assert.equal(sent[0][1].mimetype, 'video/mp4');
  assert.equal(sent[0][1].gifPlayback, true);
  assert.deepEqual(sent[0][2], { quoted: msg });
});

test('toonce validates replied image media and sends a view-once image without a temp file', async () => {
  const quoted = { mimetype: 'image/jpeg', media: Buffer.from('image') };
  const { ctx, sock, sent, replies, msg } = makeContext('toonce', quoted);
  await mediaCommands.run(sock, msg, [], ctx);
  assert.equal(replies.length, 0);
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0][1].image, quoted.media);
  assert.equal(sent[0][1].viewOnce, true);
});

test('volume commands validate numeric levels before downloading media', async () => {
  const quoted = { mimetype: 'audio/wav', media: Buffer.from('audio') };
  const { ctx, sock, replies } = makeContext('volaudio', quoted, ['999']);
  let downloads = 0;
  sock.downloadMediaMessage = async () => { downloads += 1; return quoted.media; };
  await mediaCommands.run(sock, ctx.msg, ctx.args, ctx);
  assert.equal(downloads, 0);
  assert.match(replies[0], /Usage: \.volaudio/);
});
