/**
 * Set Prefix Command - Change bot command prefix
 */

const config = require('../config/config');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'setprefix',
  aliases: ['prefix'],
  category: 'dev',
  description: 'Change bot command prefix',
  usage: '.setprefix <new prefix>',
  ownerOnly: true,
  
  async execute(ctx) {
    const { sock, msg, args } = ctx;
    const extra = ctx;

    try {
      if (args.length === 0) {
        return extra.reply(`📌 Current prefix: ${config.prefix}\n\nUsage: .setprefix <new prefix>`);
      }
      
      const newPrefix = args[0];
      
      if (newPrefix.length > 3 || !newPrefix || /\s/.test(newPrefix)) {
        return extra.reply('❌ Prefix must be 1-3 characters long!');
      }
      
      // Update config
      config.prefix = newPrefix;
      
      // Update config file
      const configPath = path.join(__dirname, '../config/config.js');
      let configContent = fs.readFileSync(configPath, 'utf-8');
      configContent = configContent.replace(/prefix:\s*['"][^'"]*['"]/, `prefix: ${JSON.stringify(newPrefix)}`);
      if (!configContent.includes(`prefix: ${JSON.stringify(newPrefix)}`)) throw new Error('Could not update the config file.');
      fs.writeFileSync(configPath, configContent);
      config.prefix = newPrefix;
      
      await extra.reply(`✅ Prefix changed to: ${newPrefix}\n\nNew command format: ${newPrefix}command`);
      
    } catch (error) {
      await extra.reply(`❌ Error: ${error.message}`);
    }
  }
};
