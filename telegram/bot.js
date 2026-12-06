// ============================================
//       ALONE MD BOT — TELEGRAM/BOT.JS
//       Telegram Bot Initializer & Router
// ============================================

'use strict';

const config = require('../config/config');
const logger = require('../utils/logger');
const { 
  handleStart, 
  handleVerify, 
  handleHelp, 
  handleStatus,
  isUserVerified,
  OWNER_NUMBER,
  CHANNEL_LINK,
  GROUP_LINK
} = require('./handlers');
const { handleReqPair } = require('./pairing');

// Simple box design
const makeBox = (title, content) => {
  const lines = content.split('\n');
  const formattedLines = lines.map(line => `┃ ${line}`).join('\n');
  return `╭━ ${title} ━╮\n┃\n${formattedLines}\n┃\n╰━━━━━━━━━━━━━━━╯`;
};

const initTelegram = (bot) => {

  // ─── /start command ───────────────────────
  bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const firstName = msg.from.first_name || 'User';

    try {
      await handleStart(bot, chatId, userId, firstName);
    } catch (err) {
      logger.error('Telegram /start error:', err.message);
      await bot.sendMessage(chatId, makeBox('ERROR', `❌ Error: ${err.message}`), { parse_mode: 'Markdown' });
    }
  });

  // ─── /reqpair command ─────────────────────
  bot.onText(/\/reqpair(?:\s+(.+))?/, async (msg, match) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const number = match[1]?.trim();

    if (!isUserVerified(userId)) {
      return bot.sendMessage(chatId,
        makeBox('ACCESS DENIED', `❌ Please verify first!\n\nSend /start and click VERIFY.`),
        { parse_mode: 'Markdown' }
      );
    }

    try {
      await handleReqPair(bot, chatId, userId, number);
    } catch (err) {
      logger.error('Telegram /reqpair error:', err.message);
      await bot.sendMessage(chatId, makeBox('ERROR', `❌ Error: ${err.message}`), { parse_mode: 'Markdown' });
    }
  });

  // ─── /help command ────────────────────────
  bot.onText(/\/help/, async (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    await handleHelp(bot, chatId, userId);
  });

  // ─── /status command ──────────────────────
  bot.onText(/\/status/, async (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    await handleStatus(bot, chatId, userId);
  });

  // ─── Callback Query (inline buttons) ─────
  bot.on('callback_query', async (query) => {
    const chatId = query.message.chat.id;
    const msgId = query.message.message_id;
    const userId = query.from.id;
    const data = query.data;
    const firstName = query.from.first_name || 'User';

    logger.info(`Callback received: ${data} from user ${userId}`);

    try {
      // Only handle verify button
      if (data === 'verify') {
        await handleVerify(bot, chatId, userId, firstName, query.id);
        try {
          await bot.deleteMessage(chatId, msgId);
        } catch(e) {}
        return;
      }

      // Acknowledge other button clicks (channel/group buttons)
      await bot.answerCallbackQuery(query.id);
      
    } catch (err) {
      logger.error('Callback query error:', err.message);
      await bot.answerCallbackQuery(query.id, { text: '❌ Error!', show_alert: false });
    }
  });

  bot.on('polling_error', (err) => {
    logger.error('Telegram polling error:', err.message);
  });

  logger.success('Telegram bot fully initialized.');
  logger.info(`📞 Owner Number: ${OWNER_NUMBER}`);
  logger.info(`📢 Channel Link: ${CHANNEL_LINK}`);
  logger.info(`👥 Group Link: ${GROUP_LINK}`);
};

module.exports = { initTelegram };