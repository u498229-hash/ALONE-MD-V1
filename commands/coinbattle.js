'use strict';

const { randomInt } = require('crypto');

const execute = async (ctx) => {
  const guess = String(ctx.args?.[0] || '').toLowerCase();
  const guesses = { h: 'heads', head: 'heads', heads: 'heads', t: 'tails', tail: 'tails', tails: 'tails' };
  const selected = guesses[guess];
  if (!selected) {
    return ctx.reply('🪙 Coin Battle\nUsage: .coinbattle <heads|tails>\nExample: .coinbattle heads');
  }

  try {
    await ctx.react('🪙');
    const result = randomInt(0, 2) === 0 ? 'heads' : 'tails';
    await ctx.reply(`🪙 *Coin Battle*\n\nYour call: *${selected}*\nCoin: *${result}*\n\n${selected === result ? '✅ You win!' : '❌ You lose this round.'}`);
    await ctx.react('✅');
  } catch (error) {
    await ctx.react('❌');
    await ctx.reply(`❌ Coin battle failed: ${error.message}`);
  }
};

module.exports = { name: 'coinbattle', aliases: [], category: 'fun', description: 'Play a heads-or-tails round against the bot.', usage: '.coinbattle <heads|tails>', execute };
