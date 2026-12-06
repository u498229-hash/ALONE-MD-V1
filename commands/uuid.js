'use strict';

const crypto = require('crypto');

async function execute(ctx) {
  const first = crypto.randomUUID();
  const second = crypto.randomUUID();
  return ctx.reply(`Generated UUIDs:\n${first}\n${second}`);
}

module.exports = {
  name: 'uuid',
  aliases: ['guid'],
  category: 'utility',
  description: 'Generate two random UUIDs',
  usage: '.uuid',
  execute,
};
