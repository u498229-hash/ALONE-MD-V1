const axios = require('axios');
const config = require('../config/proboyConfig');

module.exports = {
  name: 'blackbox',
  aliases: ['bbox', 'bb'],
  category: 'ai',
  description: '👾 Chat with BlackBox AI',
  usage: '.blackbox <your question>',

  async execute(ctx) {
    const { sock, msg, args } = ctx;
    const proboyConfig = require('../config/proboyConfig');
    const extra = { ...ctx, config: proboyConfig, prefix: proboyConfig.prefix };

    const { reply, react } = extra;
    const query = args.join(' ');
    if (!query) return reply('❌ Please provide a question.\nExample: .blackbox What is AI?');

    try {
      await react('👾');
      const res = await axios.get(
        (() => {
          const baseUrl = config.apis?.princetech?.baseUrl || 'https://api.princetechn.com/api';
          const apikey = config.apis?.princetech?.apiKey || 'prince';
          return `${baseUrl}/ai/ai?apikey=${encodeURIComponent(apikey)}&q=${encodeURIComponent(query)}`;
        })(),
        { timeout: 30000 }
      );
      const result = res.data?.result;

      if (!result) return reply('❌ No response from AI.');

      await reply(`╭═══〘 *BLACKBOX AI* 〙═══⊷❍
┃✯│ 💬 *Q:* ${query}
┃✯│
┃✯│ ${result}
╰══════════════════⊷❍`);
      await react('✅');
    } catch (e) {
      console.error(e);
      await reply(`❌ Error: ${e.message}`);
      await react('❌');
    }
  }
};
