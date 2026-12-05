'use strict';

const { randomInt } = require('crypto');

const execute = async (ctx) => {
  const guess = Number(ctx.args?.[0]);
  if (!Number.isInteger(guess) || guess < 1 || guess > 10) {
    return ctx.reply('🔢 Number Battle\nGuess a whole number from 1 to 10.\nUsage: .numbattle <1-10>\nExample: .numbattle 7');
  }

  try {
    await ctx.react('🔢');
    const answer = randomInt(1, 11);
    const outcome = guess === answer ? '✅ You win!' : `❌ You lose this round. The number was ${answer}.`;
    await ctx.reply(`🔢 *Number Battle*\n\nYour guess: *${guess}*\n${outcome}`);
    await ctx.react('✅');
  } catch (error) {
    await ctx.react('❌');
    await ctx.reply(`❌ Number battle failed: ${error.message}`);
  }
};

module.exports = { name: 'numbattle', aliases: [], category: 'fun', description: 'Guess the bot’s number from 1 to 10.', usage: '.numbattle <1-10>', execute };
