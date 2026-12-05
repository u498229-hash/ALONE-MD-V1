// Hand gestures animation
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

module.exports = {
  name: 'hand',
  aliases: ['gesture'],
  category: 'fun',
  description: 'Animated hand gestures',
  usage: '.hand',
  ownerOnly: false,

  async execute(ctx) {
    const { sock, msg, args } = ctx;
    const proboyConfig = require('../config/proboyConfig');
    const extra = { ...ctx, config: proboyConfig, prefix: proboyConfig.prefix };

    const { from, react } = extra;
    await react('👋');

    const frames = ['👉', '☝️', '👆', '🖕', '👇', '✌️', '🤞', '🖖', '🤘', '🤙', '🖐️', '👌'];
    const sentMsg = await sock.sendMessage(from, { text: '👈' }, { quoted: msg });

    let cycles = 0;
    while (cycles < 5) {
      for (let i = 0; i < frames.length; i++) {
        await sleep(300);
        await sock.sendMessage(from, { text: frames[i], edit: sentMsg.key });
      }
      cycles++;
    }
    await react('🖐️');
  }
};
