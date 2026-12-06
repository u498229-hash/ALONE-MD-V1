'use strict';

function classifyBmi(value) {
  if (value < 18.5) return 'Underweight';
  if (value < 25) return 'Normal';
  if (value < 30) return 'Overweight';
  return 'Obesity range';
}

async function execute(ctx) {
  const args = ctx.args || [];
  if (args.length !== 2) {
    return ctx.reply(`Usage: ${ctx.config?.prefix || '.'}bmi <height_cm> <weight_kg>\nExample: ${ctx.config?.prefix || '.'}bmi 170 65`);
  }

  const heightCm = Number(args[0]);
  const weightKg = Number(args[1]);
  if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg) || heightCm < 50 || heightCm > 272 || weightKg <= 0 || weightKg > 500) {
    return ctx.reply('Enter a valid height (50–272 cm) and weight (>0–500 kg).');
  }

  const bmi = weightKg / ((heightCm / 100) ** 2);
  return ctx.reply(
    `BMI: ${bmi.toFixed(1)}\n` +
    `Adult screening category: ${classifyBmi(bmi)}\n` +
    'BMI is a rough screening measure, not a diagnosis. Adult categories are not intended for children or adolescents.'
  );
}

module.exports = {
  name: 'bmi',
  aliases: [],
  category: 'utility',
  description: 'Calculate BMI from height and weight',
  usage: '.bmi <height_cm> <weight_kg>',
  execute,
  classifyBmi,
};
