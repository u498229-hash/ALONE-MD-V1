'use strict';
const execute = async (ctx) => {
  const { sock, from, msg, react } = ctx;
  const args = ctx.args || [];
  const text = args.join(' ');
  if (!text) return ctx.reply('❌ Text do!\nUsage: .typographytext YourText');
  await react('⏳');
  try {
    const fn = (text) => {
    const map = {a:'𝒶',b:'𝒷',c:'𝒸',d:'𝒹',e:'𝑒',f:'𝒻',g:'𝑔',h:'𝒽',i:'𝒾',j:'𝒿',k:'𝓀',l:'𝓁',m:'𝓂',n:'𝓃',o:'𝑜',p:'𝓅',q:'𝓆',r:'𝓇',s:'𝓈',t:'𝓉',u:'𝓊',v:'𝓋',w:'𝓌',x:'𝓍',y:'𝓎',z:'𝓏'};
    const styled = text.toLowerCase().split('').map(c => map[c] || c).join('');
    return `🖋️ *TYPOGRAPHY* 🖋️\n\n${styled}\n\n` +
           `🖋️ ━━━━━━━━━━━━━━ 🖋️`;
  };
    const reply = fn(text);
    await sock.sendMessage(from, { text: reply }, { quoted: msg });
    await react('✅');
  } catch (e) { await react('❌'); await ctx.reply('❌ Failed!'); }
};
module.exports = { name: 'typographytext', aliases: [], execute };
