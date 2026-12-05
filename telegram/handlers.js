// ============================================
//     UZAIR MD BOT — TELEGRAM/HANDLERS.JS
//     Telegram Message & Command Handlers
// ============================================

'use strict';

const config      = require('../config/config');
const pairManager = require('../pair/pairManager');
const sessionManager = require('../core/session');

// Owner Number
const OWNER_NUMBER = '9647861038311';

// Links
const CHANNEL_LINK = 'https://whatsapp.com/channel/0029Vb8RxyXDJ6GwMHiMYi1E';  // Update with your channel link
const GROUP_LINK = 'https://chat.whatsapp.com/IBIyKohRmm9ILbOXezn2c0?s=cl&p=a&mlu=1';       // Update with your group link

// Photo Links
const WELCOME_PHOTO = './assets/menu.jpg';
const VERIFY_PHOTO = 'https://i.postimg.cc/X7NxRZKR/file-00000000da2c7208afcab055935ce14b.png';

// Store verified users
const verifiedUsers = new Map();

// ─── Helper Functions ─────────────────────────
const isUserVerified = (userId) => {
  return verifiedUsers.get(userId) === true;
};

const setUserVerified = (userId) => {
  verifiedUsers.set(userId, true);
};

// ─── Simple Box Design ────────────────────────
const makeBox = (title, content) => {
  const lines = content.split('\n');
  const formattedLines = lines.map(line => `┃ ${line}`).join('\n');
  return `╭━ ${title} ━╮\n┃\n${formattedLines}\n┃\n╰━━━━━━━━━━━━━━━╯`;
};

// ─── /start Handler ───────────────────────────
const handleStart = async (bot, chatId, userId, firstName) => {
  const verified = isUserVerified(userId);

  // If already verified, show commands page
  if (verified) {
    const verifiedText = makeBox('UZAIR MD BOT', 
      `✅ Welcome back *${firstName}*!\n\n` +
      `📋 AVAILABLE COMMANDS:\n\n` +
      `🔗 /reqpair <number> — Connect WhatsApp\n` +
      `❓ /help — Show all commands\n` +
      `📊 /status — Bot status\n\n` +
      `📌 Example: /reqpair 9647861038311\n\n` +
      `👨‍💻 Developer: UZAIR\n` +
      `📞 Owner: ${OWNER_NUMBER}`);

    await bot.sendPhoto(chatId, VERIFY_PHOTO, {
      caption: verifiedText,
      parse_mode: 'Markdown',
    });
    return;
  }

  // Show welcome message with buttons in same message
  const welcomeText = makeBox('WELCOME TO UZAIR MD BOT', 
    `🤖 Hello *${firstName}* 👋\n\n` +
    `THIS IS UZAIR MD BOT WITH MANY FEATURES\n\n` +
    `👨‍💻 Developer: UZAIR\n` +
    `🔖 Version: ${config.version}\n` +
    `📞 Owner: ${OWNER_NUMBER}\n\n` +
    `🔐 Click VERIFY to start using the bot\n\n` +
    `📢 Support Us:\n` +
    `• Join our WhatsApp Channel\n` +
    `• Join our WhatsApp Group`);

  // Keyboard with 2 buttons in same row (equal size)
  const keyboard = {
    inline_keyboard: [
      [
        { text: '📢 CHANNEL', url: CHANNEL_LINK },
        { text: '👥 GROUP', url: GROUP_LINK },
      ],
      [
        { text: '✅ VERIFY', callback_data: 'verify' },
      ],
    ],
  };

  await bot.sendPhoto(chatId, WELCOME_PHOTO, {
    caption: welcomeText,
    parse_mode: 'Markdown',
    reply_markup: keyboard,
  });
};

// ─── Verify Handler (Direct Verify) ───────────
const handleVerify = async (bot, chatId, userId, firstName, messageId) => {
  // Check if already verified
  if (isUserVerified(userId)) {
    const alreadyText = makeBox('ALREADY VERIFIED', 
      `✅ You are already verified!\n\n` +
      `Use /help to see available commands.`);
    
    await bot.sendMessage(chatId, alreadyText, { parse_mode: 'Markdown' });
    try { await bot.answerCallbackQuery(messageId); } catch(e) {}
    return;
  }

  // Direct verify - no channel check
  setUserVerified(userId);
  console.log(`User ${userId} (${firstName}) successfully verified!`);
  
  const successText = makeBox('VERIFICATION SUCCESSFUL', 
    `✅ Congratulations *${firstName}*!\n\n` +
    `You now have full access to *UZAIR MD BOT*.\n\n` +
    `📋 AVAILABLE COMMANDS:\n\n` +
    `🔗 /reqpair <number> — Connect WhatsApp\n` +
    `❓ /help — Show all commands\n` +
    `📊 /status — Bot status\n\n` +
    `📌 Example: /reqpair 923001234567\n\n` +
    `👨‍💻 Developer: UZAIR\n` +
    `📞 Owner: ${OWNER_NUMBER}\n\n` +
    `📢 Support Us:\n` +
    `• Join our WhatsApp Channel\n` +
    `• Join our WhatsApp Group`);

  // Add channel and group buttons in success message too
  const keyboard = {
    inline_keyboard: [
      [
        { text: '📢 CHANNEL', url: CHANNEL_LINK },
        { text: '👥 GROUP', url: GROUP_LINK },
      ],
    ],
  };

  await bot.sendPhoto(chatId, VERIFY_PHOTO, {
    caption: successText,
    parse_mode: 'Markdown',
    reply_markup: keyboard,
  });
  
  try { await bot.answerCallbackQuery(messageId); } catch(e) {}
};

// ─── /help Handler ────────────────────────────
const handleHelp = async (bot, chatId, userId) => {
  if (!isUserVerified(userId)) {
    await bot.sendMessage(chatId, 
      makeBox('ACCESS DENIED', `❌ Please verify first using /start command.`),
      { parse_mode: 'Markdown' }
    );
    return;
  }

  const text = makeBox('HELP MENU', 
    `📖 UZAIR MD BOT — Help Menu\n\n` +
    `🤖 TELEGRAM COMMANDS:\n\n` +
    `/start — Start the bot\n` +
    `/reqpair <number> — Generate WhatsApp pairing code\n` +
    `/status — Check bot status\n` +
    `/help — Show this menu\n\n` +
    `📱 WHATSAPP COMMANDS:\n\n` +
    `Type .menu on WhatsApp to see all commands.\n\n` +
    `📝 HOW TO CONNECT:\n\n` +
    `1️⃣ Send /reqpair 923001234567\n` +
    `2️⃣ Copy the pairing code\n` +
    `3️⃣ Open WhatsApp → Settings → Linked Devices\n` +
    `4️⃣ Link a Device → Link with Phone Number\n` +
    `5️⃣ Enter the pairing code\n\n` +
    `⏰ Code expires in 2 minutes\n\n` +
    `📢 Support Us:\n` +
    `• Join our WhatsApp Channel\n` +
    `• Join our WhatsApp Group\n\n` +
    `👨‍💻 Developer: UZAIR\n` +
    `📞 Owner: ${OWNER_NUMBER}`);

  await bot.sendMessage(chatId, text, { parse_mode: 'Markdown' });
};

// ─── /status Handler ──────────────────────────
const handleStatus = async (bot, chatId, userId) => {
  if (!isUserVerified(userId)) {
    await bot.sendMessage(chatId, 
      makeBox('ACCESS DENIED', `❌ Please verify first using /start command.`),
      { parse_mode: 'Markdown' }
    );
    return;
  }

  const activeCount = pairManager.activeCount();
  const pendingCount = pairManager.pendingCount();
  const sessionCount = sessionManager.count();
  const uptime = Math.floor(process.uptime());
  const uptimeStr = `${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m ${uptime % 60}s`;

  const text = makeBox('BOT STATUS', 
    `📊 UZAIR MD BOT Status\n\n` +
    `🟢 Status: Online\n` +
    `⚡ Version: ${config.version}\n` +
    `⏱️ Uptime: ${uptimeStr}\n\n` +
    `📱 CONNECTIONS:\n` +
    `✅ Active: ${activeCount}\n` +
    `⏳ Pending: ${pendingCount}\n` +
    `💾 Sessions: ${sessionCount}\n\n` +
    `👨‍💻 Developer: UZAIR\n` +
    `📞 Owner: ${OWNER_NUMBER}`);

  await bot.sendMessage(chatId, text, { parse_mode: 'Markdown' });
};

module.exports = {
  handleStart,
  handleVerify,
  handleHelp,
  handleStatus,
  isUserVerified,
  setUserVerified,
  verifiedUsers,
  OWNER_NUMBER,
  CHANNEL_LINK,
  GROUP_LINK,
};