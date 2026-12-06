'use strict';

function getQuotedText(quoted) {
  if (!quoted) return '';
  return String(
    quoted.text
      || quoted.conversation
      || quoted.extendedTextMessage?.text
      || quoted.imageMessage?.caption
      || quoted.videoMessage?.caption
      || quoted.documentMessage?.caption
      || ''
  );
}

function getStats(text) {
  const codePoints = Array.from(text);
  const words = text.match(/\S+/gu) || [];
  const lines = text ? text.split(/\r\n|\n|\r/).length : 0;
  const sentences = text.match(/[.!?]+(?=\s|$)/gu) || [];
  return {
    characters: codePoints.length,
    nonWhitespaceCharacters: codePoints.filter((character) => !/\s/u.test(character)).length,
    words: words.length,
    lines,
    sentences: sentences.length,
    readingMinutes: words.length ? Math.max(1, Math.ceil(words.length / 200)) : 0,
  };
}

async function execute(ctx) {
  const suppliedText = (ctx.args || []).join(' ').trim();
  const text = suppliedText || getQuotedText(ctx.quoted).trim();
  if (!text) {
    return ctx.reply(`Usage: ${ctx.config?.prefix || '.'}wordcount <text>\nYou can also reply to a message with .wordcount.`);
  }

  const stats = getStats(text);
  return ctx.reply(
    `Text statistics\n` +
    `Characters (Unicode code points): ${stats.characters}\n` +
    `Non-whitespace characters: ${stats.nonWhitespaceCharacters}\n` +
    `Words: ${stats.words}\n` +
    `Lines: ${stats.lines}\n` +
    `Sentence endings: ${stats.sentences}\n` +
    `Estimated reading time: ${stats.readingMinutes} min at about 200 words/min`
  );
}

module.exports = {
  name: 'wordcount',
  aliases: ['count', 'wc'],
  category: 'utility',
  description: 'Count words and other basic text statistics',
  usage: '.wordcount <text> or reply to a message with .wordcount',
  execute,
  getQuotedText,
  getStats,
};
