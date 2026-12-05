// commands/birthday.js
// Birthday cake image generator — ephoto360 with AI fallback
'use strict';

const axios = require('axios');

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
];

const EPHOTO_URL = 'https://en.ephoto360.com/write-name-on-red-rose-birthday-cake-images-462.html';

async function fetchEphotoImage(name) {
  try {
    const formData = new URLSearchParams();
    formData.append('text[]', name);
    formData.append('submit', 'Create');

    const response = await axios.post(EPHOTO_URL, formData.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)],
        'Referer': EPHOTO_URL
      },
      timeout: 30000,
      maxRedirects: 0,
      validateStatus: status => status < 400
    });

    const html = response.data;
    const match = html.match(/<img[^>]+src=["']([^"']+\.(?:jpg|jpeg|png|webp))["'][^>]*>/i);
    if (match && match[1]) {
      let imgUrl = match[1];
      if (!imgUrl.startsWith('http')) imgUrl = 'https://en.ephoto360.com' + imgUrl;
      return imgUrl;
    }
    throw new Error('No image found in response');
  } catch (err) {
    console.error('Ephoto360 error:', err.message);
    return null;
  }
}

async function generateAIBirthdayImage(name) {
  try {
    const prompt = `A beautiful birthday cake with red roses, with the name "${name}" written on it in elegant gold letters, realistic style, high quality, 4k`;
    const apiUrl = `https://api.dreaded.site/api/imagine?text=${encodeURIComponent(prompt)}`;
    const response = await axios.get(apiUrl, {
      timeout: 45000,
      headers: { 'User-Agent': USER_AGENTS[0] },
      responseType: 'arraybuffer'
    });
    return Buffer.from(response.data);
  } catch (err) {
    console.error('AI image generation failed:', err.message);
    return null;
  }
}

module.exports = {
  name: 'birthday',
  aliases: ['bday', 'happybirthday'],
  category: 'textmaker',
  description: '🎂 Generate a birthday cake image with your name',
  usage: '.birthday <name>',
  ownerOnly: false,
  adminOnly: false,
  groupOnly: false,
  privateOnly: false,
  botAdminNeeded: false,

  async execute(sock, msg, args, extra) {
    const from = extra.from;
    const name = args.join(' ');

    if (!name) {
      return extra.reply(`╭═══〘 *USAGE* 〙═══⊷❍\n┃✯│ .birthday <name>\n┃✯│ Example: .birthday Ali\n╰══════════════════⊷❍`);
    }

    try {
      await extra.react('🎂');
      const statusMsg = await sock.sendMessage(from, {
        text: `⏳ Generating birthday image for *${name}*...\n_This may take up to 30 seconds._`
      }, { quoted: msg });
      const statusKey = statusMsg.key;

      let imageUrl = await fetchEphotoImage(name);
      let buffer = null;

      if (imageUrl) {
        const imgResp = await axios.get(imageUrl, {
          responseType: 'arraybuffer',
          timeout: 15000,
          headers: { 'User-Agent': USER_AGENTS[0] }
        });
        buffer = Buffer.from(imgResp.data);
      }

      if (!buffer) {
        await sock.sendMessage(from, {
          text: '⚠️ Ephoto360 service unavailable. Trying AI generation...',
          edit: statusKey
        });
        buffer = await generateAIBirthdayImage(name);
      }

      if (!buffer) {
        throw new Error('All methods failed');
      }

      await sock.sendMessage(from, {
        image: buffer,
        caption: `╭═══〘 *HAPPY BIRTHDAY* 〙═══⊷❍\n┃✯│ 🎂 To: ${name}\n┃✯│ ✨ May your day be filled with joy!\n╰══════════════════⊷❍`
      }, { quoted: msg });

      try { await sock.sendMessage(from, { delete: statusKey }); } catch {}
      await extra.react('✅');
    } catch (error) {
      console.error('Birthday command error:', error.message);
      await extra.reply(`❌ *Failed to generate birthday image:* ${error.message}`);
      await extra.react('❌');
    }
  }
};
