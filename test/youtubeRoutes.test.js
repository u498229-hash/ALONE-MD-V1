'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { normalizeYoutubeUrl } = require('../commands/song');

const projectRoot = path.resolve(__dirname, '..');

test('YouTube URL validation accepts supported video URL forms only', () => {
  assert.equal(
    normalizeYoutubeUrl('https://youtu.be/abc123'),
    'https://youtu.be/abc123',
  );
  assert.equal(
    normalizeYoutubeUrl('https://www.youtube.com/watch?v=abc123'),
    'https://www.youtube.com/watch?v=abc123',
  );
  assert.equal(normalizeYoutubeUrl('https://example.com/watch?v=abc123'), null);
  assert.equal(normalizeYoutubeUrl('https://youtube.com/'), null);
});

test('.play stays unchanged while .song, .ytmp3, and .ytmp4 use the new handlers', () => {
  const handler = fs.readFileSync(path.join(projectRoot, 'handlers/messageHandler.js'), 'utf8');
  assert.match(handler, /case 'play':\s+await mediaCmd\.play\(ctx\)/);
  assert.match(handler, /case 'song':\s+await songCmd\.execute\(ctx\)/);
  assert.match(handler, /case 'ytmp3':\s+await songCmd\.execute\(ctx\)/);
  assert.match(handler, /case 'ytmp4':\s+await ytmp4Cmd\.execute\(ctx\)/);
});
