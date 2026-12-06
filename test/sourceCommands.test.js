'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const commands = {
  age: require('../commands/age'),
  base64: require('../commands/base64'),
  bmi: require('../commands/bmi'),
  discount: require('../commands/discount'),
  password: require('../commands/password'),
  uuid: require('../commands/uuid'),
  wordcount: require('../commands/wordcount'),
};
const projectRoot = path.resolve(__dirname, '..');

function makeContext(overrides = {}) {
  const replies = [];
  const ctx = {
    args: [],
    isGroup: false,
    config: { prefix: '.' },
    reply: async (text) => replies.push(String(text)),
    ...overrides,
  };
  return { ctx, replies };
}

test('source-derived command plugins expose execute handlers and are listed in the menu', () => {
  const menu = fs.readFileSync(path.join(projectRoot, 'commands/menu.js'), 'utf8');
  for (const [name, command] of Object.entries(commands)) {
    assert.equal(typeof command.execute, 'function', `${name} must expose execute(ctx)`);
    assert.ok(menu.includes(`.${name}`), `.${name} should be advertised in the menu`);
  }
});

test('age validates real calendar dates and calculates leap-day age using civil days', async () => {
  const birth = commands.age.parseDate('2000-02-29');
  assert.deepEqual(birth, { year: 2000, month: 2, day: 29 });
  assert.equal(commands.age.parseDate('2001-02-29'), null);
  assert.equal(commands.age.parseDate('2000-2-29'), null);

  const age = commands.age.calculateAgeParts(birth, new Date('2026-06-15T12:00:00Z'));
  assert.deepEqual(age, { years: 26, months: 3, days: 18, totalDays: 9603 });

  const { ctx, replies } = makeContext({ args: ['2027-01-01'] });
  await commands.age.execute(ctx);
  assert.match(replies[0], /cannot be in the future/i);
});

test('base64 encodes, decodes UTF-8, and rejects malformed or non-UTF-8 data', async () => {
  const encoded = makeContext({ args: ['encode', 'Hello', 'world!'] });
  await commands.base64.execute(encoded.ctx);
  assert.match(encoded.replies[0], /SGVsbG8gd29ybGQh/);

  const decoded = makeContext({ args: ['decode', 'SGVsbG8s', 'd29ybGQh'] });
  await commands.base64.execute(decoded.ctx);
  assert.match(decoded.replies[0], /Hello,world!/);

  const invalid = makeContext({ args: ['decode', 'not-base64!'] });
  await commands.base64.execute(invalid.ctx);
  assert.match(invalid.replies[0], /Invalid Base64/);

  const invalidUtf8 = makeContext({ args: ['decode', '/w=='] });
  await commands.base64.execute(invalidUtf8.ctx);
  assert.match(invalidUtf8.replies[0], /not valid UTF-8/);
});

test('BMI reports an adult screening category and rejects invalid numeric input', async () => {
  const result = makeContext({ args: ['170', '65'] });
  await commands.bmi.execute(result.ctx);
  assert.match(result.replies[0], /BMI: 22\.5/);
  assert.match(result.replies[0], /Adult screening category: Normal/);
  assert.match(result.replies[0], /not a diagnosis/);

  const invalid = makeContext({ args: ['170cm', '65'] });
  await commands.bmi.execute(invalid.ctx);
  assert.match(invalid.replies[0], /Enter a valid height/);
});

test('BMI category boundaries match the stated adult thresholds', () => {
  assert.equal(commands.bmi.classifyBmi(18.49), 'Underweight');
  assert.equal(commands.bmi.classifyBmi(18.5), 'Normal');
  assert.equal(commands.bmi.classifyBmi(25), 'Overweight');
  assert.equal(commands.bmi.classifyBmi(30), 'Obesity range');
});

test('discount calculates savings and accepts zero price and zero percent', async () => {
  const result = makeContext({ args: ['2000', '25'] });
  await commands.discount.execute(result.ctx);
  assert.match(result.replies[0], /Original price: 2,000/);
  assert.match(result.replies[0], /Discount \(25%\): 500/);
  assert.match(result.replies[0], /Final price: 1,500/);

  const zero = makeContext({ args: ['0', '0'] });
  await commands.discount.execute(zero.ctx);
  assert.match(zero.replies[0], /Final price: 0/);
});

test('discount rejects malformed input and percentages outside the valid range', async () => {
  for (const args of [['20abc', '10'], ['100', '101'], ['100', '-1']]) {
    const result = makeContext({ args });
    await commands.discount.execute(result.ctx);
    assert.match(result.replies[0], /Enter a price/);
  }
});

test('password generation uses requested length and refuses group chats', async () => {
  const generated = makeContext({ args: ['12'] });
  await commands.password.execute(generated.ctx);
  const password = generated.replies[0].split('\n')[1];
  assert.equal(password.length, 12);
  assert.match(password, /[a-z]/);
  assert.match(password, /[A-Z]/);
  assert.match(password, /[2-9]/);
  assert.match(password, /[!@#$%^&*()\-_=+\[\]{}?]/);

  const group = makeContext({ args: ['12'], isGroup: true });
  await commands.password.execute(group.ctx);
  assert.match(group.replies[0], /only be used in a private chat/i);
  assert.doesNotMatch(group.replies[0], /Generated password/);
});

test('password rejects invalid lengths without generating a password', async () => {
  for (const args of [['7'], ['65'], ['12abc'], ['12', '16']]) {
    const result = makeContext({ args });
    await commands.password.execute(result.ctx);
    assert.match(result.replies[0], /length must be a whole number|Usage:/i);
  }
});

test('uuid generates two canonical UUID values', async () => {
  const result = makeContext();
  await commands.uuid.execute(result.ctx);
  const uuids = result.replies[0].split('\n').slice(1);
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  assert.equal(uuids.length, 2);
  assert.ok(uuids.every((value) => uuidPattern.test(value)));
  assert.notEqual(uuids[0], uuids[1]);
});

test('wordcount reports text statistics and handles Unicode code points', async () => {
  const result = makeContext({ args: ['Hello', 'world.\nGood', 'day!'] });
  await commands.wordcount.execute(result.ctx);
  assert.match(result.replies[0], /Characters \(Unicode code points\): 22/);
  assert.match(result.replies[0], /Non-whitespace characters: 19/);
  assert.match(result.replies[0], /Words: 4/);
  assert.match(result.replies[0], /Lines: 2/);
  assert.match(result.replies[0], /Sentence endings: 2/);

  const unicode = commands.wordcount.getStats('Hi 👋');
  assert.equal(unicode.characters, 4);
  assert.equal(unicode.nonWhitespaceCharacters, 3);
});

test('wordcount falls back to quoted text and gives usage when no text is provided', async () => {
  const quoted = makeContext({ quoted: { text: 'Quoted message.' } });
  await commands.wordcount.execute(quoted.ctx);
  assert.match(quoted.replies[0], /Words: 2/);

  const empty = makeContext();
  await commands.wordcount.execute(empty.ctx);
  assert.match(empty.replies[0], /Usage:/);
});
