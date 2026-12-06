'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createYtMp4Command } = require('../commands/ytmp4');

function makeContext(overrides = {}) {
  const messages = [];
  const replies = [];
  const reactions = [];
  const ctx = {
    sock: { sendMessage: async (...args) => messages.push(args) },
    from: '447700900123@s.whatsapp.net',
    msg: { key: { id: 'test-message' } },
    args: ['test video'],
    react: async (emoji) => reactions.push(emoji),
    reply: async (text) => replies.push(String(text)),
    ...overrides,
  };
  return { ctx, messages, replies, reactions };
}

test('.ytmp4 sends the video buffer instead of only a thumbnail', async () => {
  const expectedVideo = Buffer.from('offline test video');
  const { ctx, messages, replies, reactions } = makeContext();
  const command = createYtMp4Command({
    resolveVideo: async () => ({ url: 'https://www.youtube.com/watch?v=test123', title: 'Found video' }),
    downloadVideo: async () => expectedVideo,
  });

  await command(ctx);

  assert.equal(messages.length, 1);
  assert.deepEqual(messages[0][1].video, expectedVideo);
  assert.equal(messages[0][1].mimetype, 'video/mp4');
  assert.equal(Object.hasOwn(messages[0][1], 'image'), false);
  assert.deepEqual(replies, []);
  assert.deepEqual(reactions, ['⏳', '✅']);
});

test('.ytmp4 download failure does not send a preview image', async () => {
  const { ctx, messages, replies, reactions } = makeContext();
  const command = createYtMp4Command({
    resolveVideo: async () => ({ url: 'https://www.youtube.com/watch?v=test123', title: 'Found video' }),
    downloadVideo: async () => { throw new Error('provider unavailable'); },
  });

  await command(ctx);

  assert.equal(messages.length, 0);
  assert.equal(replies.length, 1);
  assert.ok(replies[0].includes('ꜰᴀɪʟᴇᴅ'));
  assert.deepEqual(reactions, ['⏳', '❌']);
});
