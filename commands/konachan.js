// commands/konachan.js
// Konachan anime image command (SFW)
'use strict';

const axios = require('axios');

const BASE    = 'https://api.princetechn.com/api/anime/konachan';
const API_KEY = 'prince';

module.exports = {
  name: 'konachan',
  aliases: ['konachansfw'],
  category: 'anime',
  description: 'Get random konachan SFW anime images',
  usage: '.konachan',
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

      const imageUrl = response.data?.result;
      if (!imageUrl || typeof imageUrl !== 'string') {
        throw new Error('Invalid image URL in API response');
      }

      const imageResponse = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': 'image/*' },
        timeout: 30000,
      });

      const imageBuffer = Buffer.from(imageResponse.data);
      if (!imageBuffer || imageBuffer.length === 0) {
        throw new Error('Empty image response');
      }

      const maxImageSize = 5 * 1024 * 1024;
      if (imageBuffer.length > maxImageSize) {
        throw new Error(`Image too large: ${(imageBuffer.length / 1024 / 1024).toFixed(2)}MB (max 5MB)`);
      }

      await sock.sendMessage(from, { image: imageBuffer }, { quoted: msg });
      await extra.react('✅');

    } catch (error) {
      console.error('konachan command error:', error.message);
      await extra.react('❌');

      if (error.response?.status === 404) {
        await extra.reply('❌ Image not found. Please try again.');
      } else if (error.response?.status === 429) {
        await extra.reply('❌ Rate limit exceeded. Please try again later.');
      } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        await extra.reply('❌ Request timed out. Please try again.');
      } else {
        await extra.reply(`❌ Failed to fetch konachan image: ${error.message}`);
      }
    }
  }
};
