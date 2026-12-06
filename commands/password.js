'use strict';

const crypto = require('crypto');
const CHARACTER_SETS = [
  'abcdefghjkmnpqrstuvwxyz',
  'ABCDEFGHJKMNPQRSTUVWXYZ',
  '23456789',
  '!@#$%^&*()-_=+[]{}?',
];
const ALL_CHARACTERS = CHARACTER_SETS.join('');

function generatePassword(length) {
  const characters = CHARACTER_SETS.map((set) => set[crypto.randomInt(set.length)]);
  while (characters.length < length) characters.push(ALL_CHARACTERS[crypto.randomInt(ALL_CHARACTERS.length)]);
  for (let index = characters.length - 1; index > 0; index -= 1) {
    const other = crypto.randomInt(index + 1);
    [characters[index], characters[other]] = [characters[other], characters[index]];
  }
  return characters.join('');
}

async function execute(ctx) {
  if (ctx.isGroup) return ctx.reply('For privacy, .password can only be used in a private chat.');
  const args = ctx.args || [];
  if (args.length > 1) return ctx.reply(`Usage: ${ctx.config?.prefix || '.'}password [length 8–64]`);

  const rawLength = args[0] || '16';
  if (!/^\d+$/.test(rawLength)) return ctx.reply('Password length must be a whole number from 8 to 64.');
  const length = Number(rawLength);
  if (!Number.isSafeInteger(length) || length < 8 || length > 64) {
    return ctx.reply('Password length must be a whole number from 8 to 64.');
  }

  return ctx.reply(`Generated password (${length} characters):\n${generatePassword(length)}\nStore it securely; it is not saved by the bot.`);
}

module.exports = {
  name: 'password',
  aliases: ['pass', 'genpass'],
  category: 'utility',
  description: 'Generate a random password in a private chat',
  usage: '.password [length 8–64]',
  execute,
  generatePassword,
};
