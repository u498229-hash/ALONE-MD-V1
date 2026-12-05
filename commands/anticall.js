const config = require('../config/config');
const fs = require('fs');
const path = require('path');

/**
 * Anti-Call Command - Enable or disable anti-call system
 */

module.exports = {
  name: 'anticall',
  category: 'dev',
  ownerOnly: true,
  description: 'Enable or disable anti-call system',
  usage: '.anticall on/off',

  async execute(ctx) {
    const { sock, msg, args } = ctx;
    const extra = ctx;

    if (!args[0]) {
      return extra.reply('Usage: .anticall on/off');
    }

    const option = args[0].toLowerCase();

    if (!['on', 'off'].includes(option)) {
      return extra.reply('Usage: .anticall on/off');
    }

    const enabled = option === 'on';

    // Update the default setting in config
    const configPath = path.join(__dirname, '../config/config.js');
    
    try {
      // Read the current config file
      let configFile = fs.readFileSync(configPath, 'utf8');
      
      const updated = configFile.replace(/rejectCalls:\s*(?:true|false)/, `rejectCalls: ${enabled}`);
      if (updated === configFile) throw new Error('Could not find rejectCalls setting in config.');
      
      // Write the updated config file
      fs.writeFileSync(configPath, updated);
      config.behavior.rejectCalls = enabled;
      
      await extra.reply(
        enabled
          ? '✅ Anti-call enabled. Calls will be auto-rejected & blocked.'
          : '❌ Anti-call disabled.'
      );
    } catch (err) {
      console.error('[anticall cmd] error:', err);
      await extra.reply('❌ Error updating anti-call setting.');
    }
  }
};
