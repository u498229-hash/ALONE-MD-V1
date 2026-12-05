'use strict';
const execute = async (ctx) => {
  const { react } = ctx;
  await react('😿');
  await ctx.reply('😿 *Sad Cat*\n\n_meow... API band ho gayi hai 😭_');
};
module.exports = { name: 'sadcat', aliases: [], execute };
