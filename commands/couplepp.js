'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'couplepp',
  aliases: ["ppcouple"],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, XeonBotInc, from, m, fetchJson, pickRandom } = buildHiraContext(ctx);
    try {
      const [male, female] = await Promise.all([
        fetchJson('https://api.waifu.pics/sfw/waifu'),
        fetchJson('https://api.waifu.pics/sfw/waifu'),
      ]);
      if (!male?.url || !female?.url) return reply('❌ Could not retrieve profile pictures right now.');
      await XeonBotInc.sendMessage(from, { image: { url: male.url }, caption: 'Couple profile — one' }, { quoted: m });
      await XeonBotInc.sendMessage(from, { image: { url: female.url }, caption: 'Couple profile — two' }, { quoted: m });
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
