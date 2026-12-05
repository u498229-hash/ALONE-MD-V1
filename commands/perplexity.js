'use strict';
const axios = require('axios');

const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const query = args.join(' ');
  if (!query) return ctx.reply('❌ *Question likho!*\nUsage: .perplexity Apna sawal yahan');
  await react('⏳');
  try {
    const res = await axios.get('https://chatgpt-api.faizankhichi.me/?q=' + encodeURIComponent(query), { timeout: 30000 });
    let reply = res.data?.response || res.data?.answer || res.data?.result || res.data?.text || res.data;
    if (!reply) return ctx.reply('❌ No response!');
    
    // Remove API branding/links
    if (typeof reply === 'string') {
      reply = reply
        .replace(/✨.*?BY FAK LAB/gs, '')
        .replace(/━+/g, '')
        .replace(/📢.*?Stay Connected:[sS]*?Website:.*?\n/g, '')
        .replace(/🔗 WhatsApp:.*$/gm, '')
        .replace(/🌐 Website:.*$/gm, '')
        .replace(/NOT FOR SALE API.*$/gm, '')
        .replace(/Stay Connected:[sS]*/g, '')
        .trim();
    }
    
    await sock.sendMessage(from, {
      text: '🤖 *PERPLEXITY*\n\n' + reply
    }, { quoted: msg });
    await react('✅');
  } catch (e) {
    await react('❌');
    await ctx.reply('❌ *AI Error!* Try again.');
  }
};

module.exports = { name: 'perplexity', aliases: [], execute };
