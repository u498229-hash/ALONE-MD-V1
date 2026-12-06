'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');
const ffmpegPath = require('ffmpeg-static');
const { toPTT } = require('../commands/lib/converter');

test('toPTT converts a short generated WAV buffer into Ogg/Opus audio', async () => {
  const generated = spawnSync(ffmpegPath, [
    '-hide_banner', '-loglevel', 'error',
    '-f', 'lavfi', '-i', 'sine=frequency=880:duration=0.2',
    '-f', 'wav', 'pipe:1',
  ], { maxBuffer: 2 * 1024 * 1024 });
  assert.equal(generated.status, 0, generated.stderr.toString('utf8'));
  assert.ok(generated.stdout.length > 0);

  const converted = await toPTT(generated.stdout);
  assert.ok(Buffer.isBuffer(converted));
  assert.equal(converted.toString('ascii', 0, 4), 'OggS');
});

test('toPTT rejects empty or non-buffer input before invoking FFmpeg', async () => {
  await assert.rejects(toPTT(Buffer.alloc(0)), /non-empty Buffer/);
  await assert.rejects(toPTT('not a buffer'), /non-empty Buffer/);
});
