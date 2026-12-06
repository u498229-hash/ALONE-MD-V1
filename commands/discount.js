'use strict';

const amountFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

async function execute(ctx) {
  const args = ctx.args || [];
  if (args.length !== 2) {
    return ctx.reply(`Usage: ${ctx.config?.prefix || '.'}discount <price> <percent_off>\nExample: ${ctx.config?.prefix || '.'}discount 2000 25`);
  }

  const price = Number(args[0]);
  const percent = Number(args[1]);
  if (!Number.isFinite(price) || !Number.isFinite(percent) || price < 0 || percent < 0 || percent > 100) {
    return ctx.reply('Enter a price of 0 or more and a discount percentage from 0 to 100.');
  }

  const savings = price * percent / 100;
  const finalPrice = price - savings;
  return ctx.reply(
    `Original price: ${amountFormat.format(price)}\n` +
    `Discount (${amountFormat.format(percent)}%): ${amountFormat.format(savings)}\n` +
    `Final price: ${amountFormat.format(finalPrice)}`
  );
}

module.exports = {
  name: 'discount',
  aliases: [],
  category: 'utility',
  description: 'Calculate savings and final price after a discount',
  usage: '.discount <price> <percent_off>',
  execute,
};
