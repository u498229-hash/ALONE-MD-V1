'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const axios = require('axios');
const imageCommand = require('../commands/image');

const root = path.resolve(__dirname, '..');
const API_URL = 'https://commons.wikimedia.org/w/api.php';
const thumbUrl = 'https://thumb.wikimedia.org/wikipedia/commons/example/800px-example.jpg';
const sourceUrl = 'https://commons.wikimedia.org/wiki/File:Example.jpg';

function makeContext(args) {
  const replies = [];
  const sent = [];
  const msg = { key: { id: 'test-message' } };
  const ctx = {
    args,
    from: '12025550123@s.whatsapp.net',
    msg,
    sock: { sendMessage: async (...values) => sent.push(values) },
    reply: async (text) => replies.push(String(text)),
  };
  return { ctx, replies, sent, msg };
}

function commonsPage(url = thumbUrl) {
  return {
    title: 'File:Example.jpg',
    imageinfo: [{
      thumburl: url,
      thumbmime: 'image/jpeg',
      mime: 'image/jpeg',
      descriptionurl: sourceUrl,
      extmetadata: {
        Artist: { value: '<a href="https://example.org">A. Creator</a>' },
        LicenseShortName: { value: 'CC BY-SA 4.0' },
      },
    }],
  };
}

test('image search route is advertised and uses the keyless command module', () => {
  const menu = fs.readFileSync(path.join(root, 'commands/menu.js'), 'utf8');
  const handler = fs.readFileSync(path.join(root, 'handlers/messageHandler.js'), 'utf8');
  assert.ok(menu.includes('.image'), '.image should be in the menu');
  assert.ok(menu.includes('.img'), '.img should be in the menu');
  assert.ok(handler.includes("require('../commands/image')"));
  assert.ok(handler.includes('imageSearchCmd.image(ctx)'));
  assert.equal(typeof imageCommand.execute, 'function');
  assert.ok(imageCommand.aliases.includes('img'));
});

test('image search validates input without making an API request', async (t) => {
  const originalGet = axios.get;
  t.after(() => { axios.get = originalGet; });
  let requests = 0;
  axios.get = async () => { requests += 1; throw new Error('should not be called'); };

  const { ctx, replies } = makeContext([]);
  await imageCommand.image(ctx);
  assert.equal(requests, 0);
  assert.match(replies[0], /Usage: \.image/);
});

test('image search queries Commons with a descriptive User-Agent and sends a credited image', async (t) => {
  const originalGet = axios.get;
  t.after(() => { axios.get = originalGet; });
  const calls = [];
  const pixels = Buffer.from('mock-image-bytes');
  axios.get = async (url, options) => {
    calls.push({ url, options });
    if (url === API_URL) {
      return { data: { query: { pages: [commonsPage()] } } };
    }
    return { data: pixels, headers: { 'content-type': 'image/jpeg' } };
  };

  const { ctx, sent, msg, replies } = makeContext(['red', 'panda']);
  await imageCommand.image(ctx);

  assert.equal(replies.length, 0);
  assert.equal(calls.length, 2);
  assert.equal(calls[0].options.params.gsrsearch, 'filetype:bitmap red panda');
  assert.match(calls[0].options.headers['User-Agent'], /^ALONEMD\/1\.0/);
  assert.equal(calls[1].url, thumbUrl);
  assert.deepEqual(sent[0][1].image, pixels);
  assert.equal(sent[0][1].mimetype, 'image/jpeg');
  assert.match(sent[0][1].caption, /A\. Creator/);
  assert.match(sent[0][1].caption, /CC BY-SA 4\.0/);
  assert.match(sent[0][1].caption, new RegExp(sourceUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.deepEqual(sent[0][2], { quoted: msg });
});

test('image search rejects non-Wikimedia thumbnail URLs and handles API failure', async (t) => {
  const originalGet = axios.get;
  t.after(() => { axios.get = originalGet; });
  let mediaRequests = 0;
  axios.get = async (url) => {
    if (url === API_URL) return { data: { query: { pages: [commonsPage('https://example.com/fake.jpg')] } } };
    mediaRequests += 1;
    throw new Error('untrusted URL must not be fetched');
  };
  const unsafe = makeContext(['cat']);
  await imageCommand.image(unsafe.ctx);
  assert.equal(mediaRequests, 0);
  assert.match(unsafe.replies[0], /No suitable images found/);

  axios.get = async () => { throw new Error('network failure'); };
  const unavailable = makeContext(['cat']);
  await imageCommand.image(unavailable.ctx);
  assert.match(unavailable.replies[0], /temporarily unavailable/);
});
