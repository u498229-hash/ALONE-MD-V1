'use strict';
const execute = async (ctx) => {
  const args = ctx.args || [];
  await ctx.react('😕');
  await ctx.reply('😕');
};
module.exports = { name: 'confused', aliases: [], execute };
