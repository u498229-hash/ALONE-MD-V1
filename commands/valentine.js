const axios = require('axios');
const config = require('../config/proboyConfig');

module.exports = {
  name: 'valentine',
  aliases: ['valentines', 'valentinesday'],
  category: 'fun',
  description: '❤️ Get a random Valentine’s Day wish',
  usage: '.valentine',
  async execute(ctx) {
    const { sock, msg, args } = ctx;
    const proboyConfig = require('../config/proboyConfig');
    const extra = { ...ctx, config: proboyConfig, prefix: proboyConfig.prefix };

    const { reply, react } = extra;
    try {
      await react('❤️');
      const baseUrl = config.apis?.princetech?.baseUrl || 'https://api.princetechn.com/api';
      const apikey = config.apis?.princetech?.apiKey || 'prince';
      const res = await axios.get(`${baseUrl}/fun/valentines`, { params: { apikey }, timeout: 30000 });
      if (res.data?.result) await reply(res.data.result);
      else await reply('❌ No wish found.');
      await react('✅');
    } catch (e) {
      await reply(`❌ Error: ${e.message}`);
      await react('❌');
    }
  }
};
