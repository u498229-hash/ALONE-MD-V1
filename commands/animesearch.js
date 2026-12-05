'use strict';
const axios = require('axios');
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  await react('⏳');
  try {
    const res = await axios.get('https://waifu.pics/api/sfw/smile', { timeout: 10000 });
    const imgUrl = res.data?.url;
    if (!imgUrl) return ctx.reply('❌ Failed!');
    const img = await axios.get(imgUrl, { responseType: 'arraybuffer', timeout: 10000 });
    await sock.sendMessage(from, { image: Buffer.from(img.data), caption: '😊 *.animesearch*' }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!\n_' + e.message + '_'); }
};
module.exports = { name: 'animesearch', aliases: [], execute };
