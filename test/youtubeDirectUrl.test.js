'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { resolveVideo } = require('../commands/song');

test('direct YouTube URLs resolve locally without a metadata/network lookup', async () => {
  const video = await resolveVideo('https://www.youtube.com/watch?v=abc123');
  assert.deepEqual(video, {
    url: 'https://www.youtube.com/watch?v=abc123',
    title: 'YouTube abc123',
    duration: null,
  });
});
