'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const blockCommand = require('../commands/block');
const shayariCommand = require('../commands/shayari');
const hugCommand = require('../commands/hug');
const { formatClassicMenu } = require('../commands/menu');
const { getActionCommand } = hugCommand;

const projectRoot = path.resolve(__dirname, '..');

function makeContext(overrides = {}) {
  const replies = [];
  const calls = [];
  const ctx = {
    isOwner: true,
    isGroup: false,
    command: 'block',
    args: ['447700900123'],
    from: '447700900999@s.whatsapp.net',
    msg: { message: {} },
    sock: {
      updateBlockStatus: async (...args) => calls.push(args),
    },
    reply: async (text) => replies.push(String(text)),
    ...overrides,
  };
  return { ctx, replies, calls };
}

test('block command blocks an explicitly supplied international number', async () => {
  const { ctx, replies, calls } = makeContext();
  await blockCommand.execute(ctx);

  assert.deepEqual(calls, [['447700900123@s.whatsapp.net', 'block']]);
  assert.match(replies[0], /Blocked: 447700900123/);
});

test('unblock alias uses a mentioned WhatsApp JID and the unblock action', async () => {
  const { ctx, replies, calls } = makeContext({
    command: 'unblock',
    args: [],
    msg: {
      message: {
        extendedTextMessage: {
          contextInfo: { mentionedJid: ['447700900456:3@s.whatsapp.net'] },
        },
      },
    },
  });
  await blockCommand.execute(ctx);

  assert.deepEqual(calls, [['447700900456@s.whatsapp.net', 'unblock']]);
  assert.match(replies[0], /Unblocked: 447700900456/);
});

test('block command rejects non-owners before calling WhatsApp', async () => {
  const { ctx, replies, calls } = makeContext({ isOwner: false });
  await blockCommand.execute(ctx);

  assert.equal(calls.length, 0);
  assert.match(replies[0], /sirf Owner/i);
});

test('block command validates targets before calling WhatsApp', async () => {
  const { ctx, replies, calls } = makeContext({ args: ['abc'] });
  await blockCommand.execute(ctx);

  assert.equal(calls.length, 0);
  assert.match(replies[0], /number, mention/i);
});

test('anime action parser prefers the normalized command context over missing msg.body', () => {
  assert.equal(getActionCommand({ command: 'kiss' }, { message: {} }), 'kiss');
  assert.equal(getActionCommand({ body: '.wave @friend' }, { message: {} }), 'wave');
  for (const alias of ['cry', 'kiss', 'slap', 'wave']) {
    assert.ok(hugCommand.aliases.includes(alias), `.${alias} is exported by the hug plugin`);
  }
});

test('shayari command replies locally without an external API', async () => {
  const replies = [];
  await shayariCommand.execute({ reply: async (text) => replies.push(String(text)) });

  assert.equal(replies.length, 1);
  assert.match(replies[0], /Aaj ki Shayari/);
  assert.match(replies[0], /ALONE MD BOT/);
});

test('menu formatter restores the classic boxed layout and keeps command entries', () => {
  const input = [
    '『 ALONE MD BOT 』',
    '✦ Simple • Fast • Powerful',
    '👑 By: ALONE MD BOT',
    '━━━━━━━━━━━━',
    '  🛠️  *GENERAL COMMANDS*',
    '━━━━━━━━━━━━',
    '╔══════════╗',
    '║ 📋 .menu — View command list',
    '╚══════════╝',
    '━━━━━━━━━━━━',
    '  🔍  *SEARCH COMMANDS*',
    '━━━━━━━━━━━━',
    '║ 🖼️ .image — Search images',
    '╚══════════╝',
    '© Powered by ALONE MD BOT',
  ].join('\n');
  const output = formatClassicMenu(input);

  assert.match(output, /『 ALONE MD BOT 』/);
  assert.match(output, /✦ Simple • Fast • Powerful/);
  assert.match(output, /👑 By: ALONE MD BOT/);
  assert.match(output, /╔══════════╗/);
  assert.match(output, /║ 📋 \.menu/);
  assert.match(output, /━━━━━━━━━━━━/);
  assert.match(output, /© Powered by ALONE MD BOT/);
  assert.doesNotMatch(output, /UZAIR/);
});

test('menu uses the requested WhatsApp Channel identity', () => {
  const menu = fs.readFileSync(path.join(projectRoot, 'commands/menu.js'), 'utf8');
  assert.match(menu, /newsletterJid:\s*'120363405921199455@newsletter'/);
  assert.match(menu, /newsletterName:\s*'ALONE MD BOT'/);
  assert.doesNotMatch(menu, /UZAIR/);
});

test('menu-listed repaired aliases have routes and unsupported entries are not advertised', () => {
  const menu = fs.readFileSync(path.join(projectRoot, 'commands/menu.js'), 'utf8');
  const handler = fs.readFileSync(path.join(projectRoot, 'handlers/messageHandler.js'), 'utf8');

  for (const command of ['ffrank', 'chatbotgrp', 'terabox', 'meme', 'indiannumber', 'imagine']) {
    assert.ok(menu.includes(`.${command}`), `.${command} should remain in the menu`);
    assert.ok(handler.includes(`'${command}'`), `.${command} should have a direct route`);
  }
  for (const command of ['tginfo', 'banchecker', 'gemini', 'meta', 'naruto', 'sasuke', 'itachi', 'nezuko', 'mikasa', 'space', 'islamic']) {
    assert.ok(!menu.includes(`.${command}`), `unimplemented .${command} should not be advertised`);
  }
});
