'use strict';

const axios = require('axios');

async function Tiktok(url) {
  if (!/^https?:\/\/(?:www\.)?(?:tiktok\.com|vm\.tiktok\.com|vt\.tiktok\.com)\//i.test(url)) {
    throw new Error('Please provide a valid TikTok URL.');
  }
  const { data } = await axios.get('https://www.tikwm.com/api/', {
    params: { url }, timeout: 30000,
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; UZAIR-MD-Bot/1.0)' },
  });
  const audio = data?.data?.music || data?.data?.music_info?.play;
  if (!audio) throw new Error('No audio was returned for this TikTok.');
  return { audio };
}

module.exports = { Tiktok };
