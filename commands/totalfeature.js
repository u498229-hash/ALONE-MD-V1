'use strict';

const fs = require('fs');
const path = require('path');
const config = require('../config/config');

module.exports = {
  name: 'totalfeature',
  aliases: ['totalfitur', 'totalcmd', 'totalcommand'],
  category: 'hira',
  description: 'Show the number of available command plugins.',
  async execute(ctx) {
    try {
      const files = fs.readdirSync(__dirname).filter((file) => file.endsWith('.js'));
      const count = files.reduce((total, file) => {
        const resolved = path.resolve(__dirname, file);
        const exported = require.cache[resolved]?.exports;
        return total + (typeof exported?.execute === 'function' ? 1 : 0);
      }, 0);
      return ctx.reply(`📊 *${config.botName}* has *${count}* command plugins available (aliases not counted).`);
    } catch (error) {
      return ctx.reply(`❌ Could not count command plugins: ${error.message}`);
    }
  },
};
