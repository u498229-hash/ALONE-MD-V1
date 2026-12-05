'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'ytvideo',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, args, prefix, command } = buildHiraContext(ctx);
    try {
      if (!args[0] || !/^https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)\//i.test(args[0])) {
        return reply(`Where is the link?\nExample: ${prefix}${command} https://youtube.com/watch?v=...`);
      }
      return require('./yt').execute(ctx);
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
