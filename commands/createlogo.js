'use strict';
const axios = require('axios');
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .createlogo YourText');
  await react('⏳');
  try {
    if (!GROQ_API_KEY) return ctx.reply('❌ GROQ_API_KEY not set!');
    const res = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: 'You are a creative text stylist. Convert the given text into a beautiful createlogo style using Unicode characters, emojis and symbols. Make it visually stunning.' },
        { role: 'user', content: 'Convert this text to createlogo style: ' + text }
      ],
      max_tokens: 200,
      temperature: 0.9,
    }, {
      headers: { 'Authorization': 'Bearer ' + GROQ_API_KEY, 'Content-Type': 'application/json' },
      timeout: 15000,
    });
    const reply = res.data?.choices?.[0]?.message?.content?.trim();
    if (!reply) return ctx.reply('❌ No response!');
    await sock.sendMessage(from, { text: '🎨 *.createlogo*\n\n' + reply }, { quoted: msg });
    await react('✅');
  } catch (e) {
    await react('❌');
    await ctx.reply('❌ Failed! Try again.');
  }
};
module.exports = { name: 'createlogo', aliases: [], execute };
