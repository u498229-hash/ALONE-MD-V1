// commands/random.js
// Random anime info + thumbnail command
'use strict';

const axios = require('axios');

const BASE    = 'https://api.princetechn.com/api/anime/random';
const API_KEY = 'prince';

module.exports = {
  name: 'random',
  aliases: ['animerandom', 'randomanime'],
  category: 'anime',
  description: 'Get random anime data',
  usage: '.random',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  privateOnly: false,
  botAdminNeeded: false,

  async execute(sock, msg, args, extra) {
    const from = extra.from;

    try {
      await extra.react('⏳');

      const url = `${BASE}?apikey=${API_KEY}`;
      const response = await axios.get(url, {
        headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'application/json' },
        timeout: 30000,
      });

      const animeData = response.data?.result;
      if (!animeData) {
        throw new Error('Invalid API response: missing anime data');
      }

      let imageBuffer = null;
      if (animeData.thumbnail) {
        try {
          const imageResponse = await axios.get(animeData.thumbnail, {
            responseType: 'arraybuffer',
            headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'image/*' },
            timeout: 30000,
          });
          imageBuffer = Buffer.from(imageResponse.data);
          if (imageBuffer.length > 5 * 1024 * 1024) imageBuffer = null;
        } catch {
          imageBuffer = null;
        }
      }

      let caption = `*${animeData.title || 'Unknown'}*\n\n`;
      if (animeData.episodes) caption += `📺 Episodes: ${animeData.episodes}\n`;
      if (animeData.status)   caption += `📊 Status: ${animeData.status}\n`;
      if (animeData.synopsis) caption += `\n📝 ${animeData.synopsis}\n`;
      if (animeData.link)     caption += `\n🔗 ${animeData.link}`;

      if (imageBuffer) {
        await sock.sendMessage(from, { image: imageBuffer, caption }, { quoted: msg });
      } else {
        await sock.sendMessage(from, { text: caption }, { quoted: msg });
      }

      await extra.react('✅');

    } catch (error) {
      console.error('random command error:', error.message);
      await extra.react('❌');

      if (error.response?.status === 404) {
        await extra.reply('❌ Anime data not found. Please try again.');
      } else if (error.response?.status === 429) {
        await extra.reply('❌ Rate limit exceeded. Please try again later.');
      } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        await extra.reply('❌ Request timed out. Please try again.');
      } else {
        await extra.reply(`❌ Failed to fetch anime data: ${error.message}`);
      }
    }
  }
};
