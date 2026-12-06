'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { createSongCommand, safeErrorSummary, resolveYoutubeCookiesPath } = require('../commands/song');

const projectRoot = path.resolve(__dirname, '..');

function makeContext(overrides = {}) {
  const messages = [];
  const replies = [];
  const reactions = [];
  const ctx = {
    sock: { sendMessage: async (...args) => messages.push(args) },
    from: '447700900123@s.whatsapp.net',
    msg: { key: { id: 'test-message' } },
    args: ['test song'],
    react: async (emoji) => reactions.push(emoji),
    reply: async (text) => replies.push(String(text)),
    ...overrides,
  };
  return { ctx, messages, replies, reactions };
}

test('.song sends the downloaded audio and does not send a thumbnail image', async () => {
  const expectedAudio = Buffer.from('offline test audio');
  const { ctx, messages, replies, reactions } = makeContext();
  const command = createSongCommand({
    searchSong: async (query) => ({ url: 'https://www.youtube.com/watch?v=test123', title: `Found ${query}` }),
    downloadAudio: async () => expectedAudio,
  });

  await command(ctx);

  assert.equal(messages.length, 1);
  assert.deepEqual(messages[0][1].audio, expectedAudio);
  assert.equal(messages[0][1].mimetype, 'audio/mpeg');
  assert.equal(messages[0][1].fileName, 'Found test song.mp3');
  assert.equal(Object.hasOwn(messages[0][1], 'image'), false);
  assert.deepEqual(replies, []);
  assert.deepEqual(reactions, ['⏳', '✅']);
});

test('.song download failure sends an error but no misleading preview image', async () => {
  const { ctx, messages, replies, reactions } = makeContext();
  const command = createSongCommand({
    searchSong: async () => ({ url: 'https://www.youtube.com/watch?v=test123', title: 'Found song' }),
    downloadAudio: async () => { throw new Error('provider unavailable'); },
  });

  await command(ctx);

  assert.equal(messages.length, 0);
  assert.equal(replies.length, 1);
  assert.ok(replies[0].includes('ꜰᴀɪʟᴇᴅ'));
  assert.deepEqual(reactions, ['⏳', '❌']);
});

test('song error diagnostics show useful failure details while redacting URLs and credentials', () => {
  const summary = safeErrorSummary({
    name: 'ChildProcessError',
    code: 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER',
    exitCode: 1,
    stderr: 'ERROR: login required https://youtube.com/watch?v=secret token=private-value',
  });

  assert.match(summary, /type=ChildProcessError/);
  assert.match(summary, /code=ERR_CHILD_PROCESS_STDIO_MAXBUFFER/);
  assert.match(summary, /exit=1/);
  assert.match(summary, /login required/);
  assert.doesNotMatch(summary, /youtube\.com|secret|private-value/);
  assert.ok(summary.length <= 450);
});

test('YouTube cookies secret file accepts Netscape format and rejects invalid files', async (t) => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alone-song-cookies-test-'));
  const cookiesPath = path.join(tempDir, 'youtube-cookies.txt');
  t.after(() => fs.rmSync(tempDir, { recursive: true, force: true }));

  fs.writeFileSync(cookiesPath, '# Netscape HTTP Cookie File\n.youtube.com\tTRUE\t/\tTRUE\t0\tSID\tfake-cookie\n');
  assert.equal(await resolveYoutubeCookiesPath(cookiesPath), cookiesPath);

  fs.writeFileSync(cookiesPath, 'not a cookie file\n');
  await assert.rejects(resolveYoutubeCookiesPath(cookiesPath), /youtube_cookies_invalid_format/);
});

test('.song empty query returns before searching or attempting a download', async () => {
  const { ctx, messages, replies, reactions } = makeContext({ args: [] });
  const command = createSongCommand({
    searchSong: async () => { throw new Error('must not search'); },
    downloadAudio: async () => { throw new Error('must not download'); },
  });

  await command(ctx);

  assert.equal(messages.length, 0);
  assert.equal(replies.length, 1);
  assert.deepEqual(reactions, []);
});

test('.play and .song both use the audio-only downloader route', () => {
  const handler = fs.readFileSync(path.join(projectRoot, 'handlers/messageHandler.js'), 'utf8');
  assert.match(handler, /case 'play': case 'song':\s+await songCmd\.execute\(ctx\)/);
});
