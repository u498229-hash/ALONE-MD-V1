'use strict';

function isLeapYear(year) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function dateSerial(date) {
  return Math.floor(Date.UTC(date.year, date.month - 1, date.day) / 86400000);
}

function parseDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!match) return null;
  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  if (date.year < 1 || date.month < 1 || date.month > 12) return null;
  if (date.day < 1 || date.day > daysInMonth(date.year, date.month)) return null;
  return date;
}

function addMonths(date, count) {
  const monthIndex = date.year * 12 + (date.month - 1) + count;
  const year = Math.floor(monthIndex / 12);
  const month = ((monthIndex % 12) + 12) % 12 + 1;
  return { year, month, day: Math.min(date.day, daysInMonth(year, month)) };
}

function anniversaryDay(year, month, day) {
  // Treat a Feb. 29 birthday as Feb. 28 in non-leap years.
  return month === 2 && day === 29 && !isLeapYear(year) ? 28 : day;
}

function calculateAgeParts(birth, now = new Date()) {
  const today = { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
  const birthSerial = dateSerial(birth);
  const todaySerial = dateSerial(today);
  if (birthSerial > todaySerial) return null;

  let years = today.year - birth.year;
  const thisYearBirthday = anniversaryDay(today.year, birth.month, birth.day);
  if (today.month < birth.month || (today.month === birth.month && today.day < thisYearBirthday)) years -= 1;

  const anchorYear = birth.year + years;
  const anchor = {
    year: anchorYear,
    month: birth.month,
    day: anniversaryDay(anchorYear, birth.month, birth.day),
  };
  let months = (today.year - anchor.year) * 12 + today.month - anchor.month;
  while (months > 0 && dateSerial(addMonths(anchor, months)) > todaySerial) months -= 1;
  const monthAnchor = addMonths(anchor, months);

  return {
    years,
    months,
    days: todaySerial - dateSerial(monthAnchor),
    totalDays: todaySerial - birthSerial,
  };
}

async function execute(ctx) {
  const args = ctx.args || [];
  if (args.length !== 1) {
    return ctx.reply(`Usage: ${ctx.config?.prefix || '.'}age YYYY-MM-DD\nExample: ${ctx.config?.prefix || '.'}age 2000-02-29`);
  }

  const birth = parseDate(args[0]);
  if (!birth) return ctx.reply('Please use a real birth date in YYYY-MM-DD format.');
  const age = calculateAgeParts(birth);
  if (!age) return ctx.reply('Birth date cannot be in the future.');

  return ctx.reply(
    `Age: ${age.years} years, ${age.months} months, ${age.days} days\n` +
    `Total elapsed days: ${age.totalDays}\n` +
    'Calendar age uses the bot server’s current date; Feb. 29 birthdays use Feb. 28 in non-leap years.'
  );
}

module.exports = {
  name: 'age',
  aliases: [],
  category: 'utility',
  description: 'Calculate calendar age from a birth date',
  usage: '.age YYYY-MM-DD',
  execute,
  parseDate,
  calculateAgeParts,
};
