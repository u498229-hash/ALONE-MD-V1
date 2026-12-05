const config = require('../config/config');
const fs = require('fs');
const path = require('path');

module.exports = {
  name: 'uninstall',
  aliases: ['removeplugin', 'delplugin', 'unload'],
  category: 'dev',
  description: 'Uninstall a plugin by name (deletes its file)',
  usage: `${config.prefix}uninstall <plugin_name>`,
  ownerOnly: true,

  async execute(ctx) {
    const { sock, msg, args } = ctx;
    const extra = ctx;

    try {
      if (!args.length) {
        return extra.reply(`❌ Please provide a plugin name.\nUsage: ${this.usage}`);
      }

      const targetName = args[0].toLowerCase();
      const commandsDir = __dirname;

      let foundPath = null;
      let foundCategory = null;

      for (const file of fs.readdirSync(commandsDir).filter(name => name.endsWith('.js'))) {
        const filePath = path.join(commandsDir, file);
        try {
          const mod = require(filePath);
          if (mod && mod.name) {
            const names = [mod.name, ...(mod.aliases || [])].map(name => String(name).toLowerCase());
            if (names.includes(targetName)) { foundPath = filePath; foundCategory = 'commands'; break; }
          }
        } catch (_) {}
      }

      if (!foundPath) {
        return extra.reply(`❌ Plugin *${targetName}* not found.`);
      }

      // Delete the file
      fs.unlinkSync(foundPath);

      // Remove from require cache so next reload doesn’t pick it up
      delete require.cache[require.resolve(foundPath)];

      await extra.reply(
        `✅ Plugin *${targetName}* (${foundCategory}/${path.basename(foundPath)}) uninstalled.\n` +
        `⚠️ Please restart the bot to fully remove it from the command list.`
      );
    } catch (error) {
      console.error('[uninstall]', error);
      await extra.reply(`❌ ${error.message}`);
    }
  }
};
