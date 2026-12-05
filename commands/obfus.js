'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'obfus',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, q, prefix, command, isOwner, XeonStickOwner } = buildHiraContext(ctx);
    try {
      if (!isOwner) return XeonStickOwner();
      if (!q) return reply(`Example: ${prefix}${command} const hello = 'world';`);
      const JavaScriptObfuscator = require('javascript-obfuscator');
      const result = JavaScriptObfuscator.obfuscate(q, { compact: true, stringArray: true });
      return reply(`✅ Obfuscated code:\n\n\`\`\`js\n${result.getObfuscatedCode().slice(0, 3000)}\n\`\`\``);
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
