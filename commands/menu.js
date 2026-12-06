// ============================================
//      UZAIR  MD BOT — COMMANDS/MENU.JS
//      .menu Command — Full Command List
// ============================================

// ============================================
//      UZAIR  MD BOT — COMMANDS/MENU.JS
//      .menu Command — Full Command List
// ============================================

// ============================================
//      UZAIR  MD BOT — COMMANDS/MENU.JS
//      .menu Command — Full Command List
// ============================================

// ============================================
//      UZAIR  MD BOT — COMMANDS/MENU.JS
//      .menu Command — Full Command List
// ============================================

'use strict';

const fs      = require('fs');
const path    = require('path');
const config  = require('../config/config');
const db      = require('../database/db');

const formatPremiumMenu = (text) => {
  const lines = String(text).trim().split(/\r?\n/);
  const formatted = [];
  let section = 0;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const title = lines[index + 1]?.match(/\*([^*]+)\*/)?.[1];
    if (/^━+$/.test(line.trim()) && title && /^━+$/.test((lines[index + 2] || '').trim())) {
      section += 1;
      const cleanTitle = title.replace(/\bCOMMANDS?\b/gi, '').trim().toUpperCase();
      formatted.push('', `${String(section).padStart(2, '0')} / ${cleanTitle}`);
      index += 2;
      continue;
    }

    if (/^[╔╠╚][═]+[╗╣╝]?$/.test(line.trim())) continue;
    if (/^▓+$/.test(line.trim())) continue;
    if (/^\s*║/.test(line)) {
      const content = line.replace(/^\s*║\s?/, '').trimEnd();
      formatted.push(/FF COMMANDS/i.test(content) ? '00 / FREE FIRE' : `› ${content}`);
      continue;
    }
    const commandCount = line.match(/Total Commands\s*:\s*(\d+)/i);
    if (commandCount) {
      formatted.push(`✦ Total Commands: ${commandCount[1]}`);
      continue;
    }
    if (/Powered by/i.test(line)) {
      formatted.push('© Powered by UZAIR × ALONE MD BOT');
      continue;
    }
    if (/^\s*>.*DEVELOPER\s*:/i.test(line)) {
      formatted.push('> ✦ Developer: UZAIR');
      continue;
    }
    if (/^━+$/.test(line.trim())) {
      formatted.push('┈┈┈┈┈┈┈┈┈┈┈┈');
      continue;
    }
    formatted.push(line);
  }

  return formatted.join('\n').replace(/\n{3,}/g, '\n\n').trim();
};

const run = async (ctx) => {
  const { sock, msg, from, botNum, isGroup, react, sender } = ctx;

  await react('⏳');

  // ─── Loading Animation ───
  if (isGroup) {
    const { key } = await sock.sendMessage(from, { text: '⚡ *UZAIR MD BOT* — BOOTING...' }, { quoted: msg });

    const frames = [
      { p: '20%',  b: '█░░░░░░░░░', s: '🔌 CONNECTING...'      },
      { p: '40%',  b: '███░░░░░░░', s: '📡 FETCHING DATA...'   },
      { p: '60%',  b: '█████░░░░░', s: '⚙️  PROCESSING...'      },
      { p: '80%',  b: '███████░░░', s: '🔐 SECURING...'         },
      { p: '100%', b: '██████████', s: '✅ READY TO SERVE!'     },
    ];

    for (const frame of frames) {
      const loadingText =
        `┏━━━━━━━━━━━━━━━━━━┓\n` +
        `┃  ⚡ UZAIR MD BOT  ┃\n` +
        `┃  ${frame.b} ${frame.p.padStart(4)}\n` +
        `┃  ${frame.s}\n` +
        `┗━━━━━━━━━━━━━━━━━━┛`;
      await sock.sendMessage(from, { edit: key, text: loadingText });
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  }

  const prefix       = config.prefix;
  const time         = new Date().toLocaleTimeString('en-PK', { timeZone: 'Asia/Karachi' });
  const date         = new Date().toLocaleDateString('en-PK', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'Asia/Karachi' });
  const userName     = msg.pushName || 'User';
  const botMode      = db.getBotMode(botNum.replace(/[^0-9]/g, ''));
  const modeEmoji    = botMode === 'public' ? '🌍 PUBLIC' : '🔒 PRIVATE';

  // ─── User Number ───
  let userNumber = '';
  if (sender) {
    let raw = sender.split('@')[0].replace(/[^0-9]/g, '');
    if (raw.startsWith('92') && raw.length === 12)       userNumber = '0' + raw.slice(2);
    else if (raw.length === 11 && raw.startsWith('03'))  userNumber = raw;
    else if (raw.length === 10 && raw.startsWith('3'))   userNumber = '0' + raw;
    else                                                  userNumber = raw;
  }
  const displayNumber = userNumber || 'Unknown';

  const menuText =
`
『 U Z A I R  M D 』
✦ Simple • Fast • Powerful
┈┈┈┈┈┈┈┈┈┈┈┈┈

👋 Welcome, ${userName}
🤖 Bot: UZAIR MD BOT
👤 User: ${userName}
📱 Number: ${displayNumber}
👑 Developer: UZAIR
🌐 Mode: ${modeEmoji}
🔑 Prefix: ${prefix}
🕒 Time: ${time}
📅 Date: ${date}

╔════════════════════════════════
║          🎮 FF COMMANDS 🎮           
╠════════════════════════════════
║ 🎯 .ffinfo  — Free Fire player info (UID required)
║ 🏆 .ffrank  — Free Fire BR/CS rank details (UID required)
╚════════════════════════════════

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🛠️  *GENERAL COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 📋 .menu     — View full command list
║ 🏓 .ping     — Check bot response speed
║ 💚 .alive    — Check if bot is online
║ ℹ️  .info     — View complete bot information
║ ⏱️  .uptime   — Check how long bot has been running
║ ⚡ .speed    — Run internet speed test
║ 👑 .owner    — View owner contact info
║ 🔗 .pair     — Pair a new device with bot
║ ⚙️ .attp  — Create animated text sticker
║ ⚙️ .numlist  — Get comma‑separated phone numbers of a group
║ ⚙️ .save  — Save any Status  by replying with .save (works for status forwards too)
║ ⚙️ .simage  — Convert sticker to image (PNG)
║ ⚙️ .take  — Steal a sticker and change its packname
║ ⚙️ .viewonce2  — Reveal view‑once media and send it to your own self‑chat
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  👑  *OWNER COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 🔄 .mode        — Switch bot mode public/private
║ ➕ .addowner    — Add a new bot owner
║ ➖ .removeowner — Remove an existing owner
║ 🗑️  .antidelete  — Recover deleted messages
║ 💬 .chatbotdm   — Toggle chatbot in DMs
║ 👥 .chatbotgrp  — Toggle chatbot in groups
║ 📢 .broadcast   — Send message to all users
║ 🚫 .block       — Block a number from bot
║ ✅ .unblock     — Unblock a blocked number
║ 🔁 .restart     — Restart the bot
║ 💤 .afk         — Enable away from keyboard mode
║ 🔔 .pnotify     — Toggle private notifications
║ 🔕 .dnotify     — Toggle delete notifications
║ 🔒 .restrict    — Restrict group permissions
║ 🖼️  .setmenuimage — Change menu image
║ 👑 .anticall  — Enable or disable anti-call system
║ 👑 .button  — Enable or disable button menu mode
║ 👑 .forward  — Forward a replied message to multiple JIDs/LIDs
║ 👑 .groupjids  — List all groups with name and JID
║ 👑 .setprefix  — Change bot command prefix
║ 👑 .taggroups  — 📢 Send a message to multiple groups (separate JIDs with commas, then ±)
║ 👑 .uninstall  — Uninstall a plugin by name (deletes its file)
║ 👑 .addprem  — Add a premium user (owner)
║ 👑 .buypremium  — View premium purchase info
║ 👑 .getsession  — Get bot session info (owner)
║ 👑 .hapusabsen  — Clear attendance list
║ 👑 .listapk  — List available APK files
║ 👑 .listimage  — List saved images
║ 👑 .listowner  — List bot owners
║ 👑 .listpdf  — List available PDF files
║ 👑 .listprem  — List premium users
║ 👑 .listvideo  — List saved videos
║ 👑 .listvn  — List saved voice notes
║ 👑 .listzip  — List available ZIP files
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  👥  *GROUP COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 👢 .kick       — Remove a member from group
║ ➕ .add        — Add a new member to group
║ ⬆️  .promote    — Promote member to admin
║ ⬇️  .demote     — Demote admin to member
║ 🔇 .mute       — Mute group (no messages)
║ 🔊 .unmute     — Unmute group
║ 📌 .tagall     — Tag all group members
║ 👻 .hidetag    — Tag all silently
║ ℹ️  .groupinfo  — View full group information
║ ✏️  .setname    — Change group name
║ 📝 .setdesc    — Change group description
║ 🖼️  .setppgc    — Change group profile picture
║ 🔗 .linkgc     — Get group invite link
║ 🔄 .revokegc   — Reset group invite link
║ 🚫 .antilink   — Block link sharing in group
║ ⚠️  .warn       — Warn a member
║ 🔄 .resetwarn  — Reset member warnings
║ 👋 .welcome    — Toggle welcome message
║ 👋 .bye        — Toggle goodbye message
║ 👥 .ginfo  — ℹ️ Get detailed group information
║ 👥 .lockgs  — 🔒 Lock group settings (only admins can edit)
║ 👥 .online  — 🟢 List members currently online in the group
║ 👥 .unlockgs  — 🔓 Unlock group settings (all members can edit)
║ 👥 .vcf  — 📇 Save all group members as vCard file
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🎵  *MEDIA COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 🎵 .play    — Play audio from YouTube
║ 🎬 .video   — Play video from YouTube
║ 🎶 .song    — Download any song with name
║ 🎞️  .gif     — Download GIF
║ 🔄 .tomp3   — Convert video to mp3
║ 🎬 .ig  — 📸 Download Instagram reels/videos
║ 🎬 .img  — 🖼️ Search for images using Google (up to 10 results)
║ 🎬 .wallpapers  — 🖼️ Search for HD wallpapers (up to 10 results)
║ 🎬 .yt  — 🎬 Download YouTube videos (supports URL or search query)
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🎭  *STICKER COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 🎭 .sticker     — Convert image/video to sticker
║ 🖼️  .toimg       — Convert sticker to image
║ ℹ️  .stickerinfo — View sticker details
║ 😜 .emojimix    — Mix 2 emojis into sticker
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📥  *DOWNLOADER COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ ▶️  .ytmp3     — Download YouTube video as mp3
║ 📹 .ytmp4     — Download YouTube video
║ 🎵 .tiktok    — Download TikTok video
║ 📸 .instagram — Download Instagram post/reel
║ 📘 .facebook  — Download Facebook video
║ 🐦 .twitter   — Download Twitter/X video
║ 📦 .terabox   — Download Terabox files
║ 📱 .apk       — Download Android APK files
║ ✂️  .capcut    — Download CapCut video
║ 💾 .gdrive    — Download Google Drive files
║ 🔥 .mediafire — Download MediaFire files
║ 📌 .pinterest — Download Pinterest images
║ 📷 .qr        — Generate QR code
║ ⬇️ .igvideo  — Download Instagram video
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🔍  *SEARCH COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 🌐 .google    — Search anything on Google
║ 🌤️  .weather   — Get live weather of any city
║ 📖 .wiki      — Search Wikipedia articles
║ 🎵 .lyrics    — Find lyrics of any song
║ 🖼️  .image     — Search images on Google
║ 🖼️  .wallpaper — Download HD wallpapers
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  😂  *FUN COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 😂 .joke     — Get a funny joke
║ 💬 .quote    — Get a motivational quote
║ 💡 .fact     — Get an interesting fact
║ 🎱 .8ball    — Ask the magic 8 ball
║ 😈 .dare     — Get a random dare
║ 💯 .truth    — Get a truth question
║ 💘 .ship     — Check love % between 2 people
║ ⭐ .rate     — Rate anything out of 10
║ 💣 .boom     — Send a funny boom message
║ 💻 .hack     — Show fake hacking animation
║ 💌 .shayari  — Get shayari
║ 😜 .meme     — Get a random funny meme
║ 😂 .advice  — 💡 Get a random piece of advice
║ 😂 .bfsday  — 👦 Get a random Boyfriend’s Day wish
║ 😂 .christmas  — 🎄 Get a random Christmas wish
║ 😂 .clock  — Animated analog clock
║ 😂 .compliment  — compliment
║ 😂 .face  — Animated square face
║ 😂 .fathersday  — 👨 Get a random Father’s Day wish
║ 😂 .flirt  — 😉 Get a flirty pick‑up line
║ 😂 .funfact  — 🧠 Get a random fun fact
║ 😂 .gayrate  — Playful gay percentage. Reply or mention a user.
║ 😂 .gfsday  — 👧 Get a random Girlfriend’s Day wish
║ 😂 .goodnight  — 🌙 Get a sweet goodnight wish
║ 😂 .gratitude  — 🙏 Get a gratitude quote
║ 😂 .halloween  — 🎃 Get a random Halloween wish
║ 😂 .hand  — Animated hand gestures
║ 😂 .heartbeat  — Beating heart animation
║ 😂 .heartbreak  — 💔 Get a heartbreak quote
║ 😂 .insult  — Give a silly insult to a user. Reply or mention to target someone.
║ 😂 .jio  — JIO network boosting animation
║ 😂 .lovequotes  — ❤️ Get a romantic love quote
║ 😂 .memesearch  — memesearch
║ 😂 .moon2  — Animated moon phases (single emoji)
║ 😂 .mothersday  — 👩 Get a random Mother’s Day wish
║ 😂 .motivation  — 💪 Get a motivational quote
║ 😂 .newyear  — 🎆 Get a random New Year wish
║ 😂 .pies  — pies
║ 😂 .quotes  — 📝 Get a random general quote
║ 😂 .roll  — Rolls a dice with animation
║ 😂 .stupid  — Animation: brain being thrown into trash
║ 😂 .thankyou  — 🙌 Get a thank you quote
║ 😂 .valentine  — ❤️ Get a random Valentine’s Day wish
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ✅  *FUNCHECK COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 🔥 .hotcheck      — Check hot %
║ 🧠 .smartcheck    — Check smart %
║ 😎 .coolcheck     — Check cool %
║ 🤪 .stupidcheck   — Check stupid %
║ 😈 .evilcheck     — Check evil %
║ 🐶 .dogcheck      — Check dog %
║ 💕 .waifucheck    — Check waifu %
║ 🌈 .gaycheck      — Check gay %
║ 🤢 .uncleancheck  — Check unclean %
║ 🏆 .greatcheckcase — Check great %
║ ✅ .awesomecheck  — Check awesome %
║ ✅ .beautifulcheck  — Check beautiful %
║ ✅ .charactercheck  — Check character %
║ ✅ .handsomecheck  — Check handsome %
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🔧  *UTILITY COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 🗣️  .tts        — Convert text to voice
║ 🌍 .translate  — Translate text
║ 🔗 .shorturl   — Shorten a long URL
║ 🔄 .reverse    — Reverse any text
║ ✨ .fancy      — Convert text to stylish fonts
║ 👁️  .viewonce   — Save view once messages
║ 🆔 .getcid     — Get contact ID
║ 📱 .phoneinfo  — Get phone number info
║ 📸 .ssweb      — Screenshot of any website
║ 🪪 .jid        — View WhatsApp JID
║ 📊 .numberinfo — Get number information
║ 📱 .indiannumber — Indian number information
║ 🔧 .calc  — Calculate math expressions
║ 🔧 .define  — 📚 Get definitions from Urban Dictionary (all definitions in separate messages)
║ 🔧 .download  — Download file from direct URL
║ 🔧 .age  — Calculate age from a birth date (YYYY-MM-DD)
║ 🔧 .base64  — Encode or decode UTF-8 text
║ 🔧 .bmi  — Calculate BMI (adult screening estimate)
║ 🔧 .discount  — Calculate discount savings and final price
║ 🔧 .password  — Generate a password in a private chat
║ 🔧 .uuid  — Generate two random UUIDs
║ 🔧 .wordcount  — Count words and text statistics (or reply to text)
║ 🔧 .npm  — 📦 Show npm package info or install packages (install is owner-only)
║ 🔧 .obfuscate  — Obfuscate a JavaScript file with strong protection
║ 🔧 .anime  — Get random anime info/pic
║ 🔧 .animequote  — Get a random anime quote
║ 🔧 .ash  — Ash command
║ 🔧 .autoswview  — Autoswview command
║ 🔧 .black  — Black command
║ 🔧 .blue  — Blue command
║ 🔧 .brightskyblue  — Brightskyblue command
║ 🔧 .can  — Ask a silly yes/no question
║ 🔧 .chocolate  — Chocolate command
║ 🔧 .couplepp  — Couplepp command
║ 🔧 .cyan  — Cyan command
║ 🔧 .d  — D command
║ 🔧 .dalle  — Generate AI image with DALL-E
║ 🔧 .darkblue  — Darkblue command
║ 🔧 .darkgray  — Darkgray command
║ 🔧 .darkgreen  — Darkgreen command
║ 🔧 .darkishgray  — Darkishgray command
║ 🔧 .darkishgreen  — Darkishgreen command
║ 🔧 .darkishpurple  — Darkishpurple command
║ 🔧 .darkishred  — Darkishred command
║ 🔧 .darkmagenta  — Darkmagenta command
║ 🔧 .darkorange  — Darkorange command
║ 🔧 .darkpurple  — Darkpurple command
║ 🔧 .darkred  — Darkred command
║ 🔧 .dbinary  — Decode binary to text
║ 🔧 .deeppink  — Deeppink command
║ 🔧 .downvote  — Downvote a poll/post
║ 🔧 .ebinary  — Encode text to binary
║ 🔧 .fliptext  — Flip your text upside down
║ 🔧 .friend  — Friend command
║ 🔧 .fuchsia  — Fuchsia command
║ 🔧 .gold  — Gold command
║ 🔧 .goldenrod  — Goldenrod command
║ 🔧 .green  — Green command
║ 🔧 .happymod  — Get HappyMod app info
║ 🔧 .hotpink  — Hotpink command
║ 🔧 .how  — Ask "how" style question
║ 🔧 .id  — Get your WhatsApp ID
║ 🔧 .is  — Ask "is" style question
║ 🔧 .lightblue  — Lightblue command
║ 🔧 .lightpink  — Lightpink command
║ 🔧 .lightskyblue  — Lightskyblue command
║ 🔧 .magenta  — Magenta command
║ 🔧 .mossgreen  — Mossgreen command
║ 🔧 .myip  — Myip command
║ 🔧 .navyblue  — Navyblue command
║ 🔧 .obfus  — Obfuscate JavaScript code
║ 🔧 .orange  — Orange command
║ 🔧 .orangered  — Orangered command
║ 🔧 .peachpuff  — Peachpuff command
║ 🔧 .pickupline  — Pickupline command
║ 🔧 .pink  — Pink command
║ 🔧 .poll  — Create a poll
║ 🔧 .quran  — Quran command
║ 🔧 .react  — React command
║ 🔧 .red  — Red command
║ 🔧 .rentbot  — Rent bot subscription info
║ 🔧 .request  — Send a feature request
║ 🔧 .ringtone  — Get a random ringtone
║ 🔧 .runtime  — Runtime command
║ 🔧 .salmon  — Salmon command
║ 🔧 .say  — Say command
║ 🔧 .seagreen  — Seagreen command
║ 🔧 .sendcontact  — Sendcontact command
║ 🔧 .skyblue  — Skyblue command
║ 🔧 .sound1  — Sound1 command
║ 🔧 .stopjadibot  — Stopjadibot command
║ 🔧 .style  — Style command
║ 🔧 .tan  — Tan command
║ 🔧 .teal  — Teal command
║ 🔧 .tiktokaudio  — Download TikTok audio
║ 🔧 .totalfeature  — Totalfeature command
║ 🔧 .upvote  — Upvote command
║ 🔧 .violet  — Violet command
║ 🔧 .vote  — Vote command
║ 🔧 .what  — What command
║ 🔧 .wheat  — Wheat command
║ 🔧 .when  — When command
║ 🔧 .where  — Where command
║ 🔧 .white  — White command
║ 🔧 .wikimedia  — Wikimedia command
║ 🔧 .yellow  — Yellow command
║ 🔧 .yts  — Yts command
║ 🔧 .ytvideo  — Ytvideo command
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🔍  *STALK COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 📸 .igstalk   — Instagram profile info
║ 🐙 .ghstalk   — GitHub profile info
║ 📦 .npmstalk  — NPM package info
║ 🎵 .ttstalk   — TikTok profile info
║ 🎮 .ffstalk   — Free Fire player info
║ 🎮 .mlstalk   — Mobile Legends player info
║ 🕵️ .githubstalk  — Stalk a GitHub profile
║ 🕵️ .tiktokstalk  — Tiktokstalk command
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🤖  *AI COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 🧠 .claude    — Chat with Claude AI
║ 🤖 .chatgpt   — Ask anything to ChatGPT
║ 🤖 .gpt4      — GPT-4 AI
║ 🤖 .gpt3      — GPT-3 AI
║ 😈 .wormgpt   — Chat with WormGPT
║ 🤖 .deepseek  — DeepSeek AI
║ 🤖 .llama3    — Meta LLaMA 3
║ 🤖 .mistral   — Mistral AI
║ 🔍 .perplexity — Perplexity AI
║ 🤖 .copilot   — Microsoft Copilot
║ 🤖 .kimi      — Kimi AI
║ 🤖 .bard      — Google Bard
║ 🤖 .nova      — Nova AI
║ 🤖 .brain     — Brain AI
║ 🤖 .genius    — Genius AI
║ 🤖 .elite     — Elite AI
║ 🤖 .proai     — Pro AI
║ 📐 .mathgpt   — Math solver AI
║ ✍️  .grammar   — Grammar fixer AI
║ 💻 .codegpt   — Code generator AI
║ 🎨 .imagine   — Generate AI image (DALL-E handler)
║ 🖼️  .hd        — Enhance image to HD
║ 🤖 .3dlogo  — Generate 3D logo images from a text prompt
║ 🤖 .adorablekawaii  — Generate AI image in adorable kawaii style
║ 🤖 .ai  — Ask the AI anything
║ 🤖 .aicode  — 💻 Generate code using AI
║ 🤖 .alcoholink  — Generate AI image in alcohol ink style
║ 🤖 .blackbox  — 👾 Chat with BlackBox AI
║ 🤖 .caricature  — Generate AI image in caricature style
║ 🤖 .coloredpencilart  — Generate AI image in colored pencil art style
║ 🤖 .comic  — Generate AI image in comic style
║ 🤖 .crossstitching  — Generate AI image in cross stitching style
║ 🤖 .cubist  — Generate AI image in cubist style
║ 🤖 .drippingpaintsplatter  — Generate AI image in dripping paint splatter style
║ 🤖 .explain  — 📚 Explain a concept simply
║ 🤖 .fauvism  — Generate AI image in fauvism style
║ 🤖 .futuristicretrocyberpunk  — Generate AI image in futuristic retro cyberpunk style
║ 🤖 .generatesticker  — Generate AI image in sticker style
║ 🤖 .graffiti  — Generate AI image in graffiti style
║ 🤖 .inkdripping  — Generate AI image in ink dripping style
║ 🤖 .lineart  — Generate AI image in line art style
║ 🤖 .lowpoly  — Generate AI image in lowpoly style
║ 🤖 .manga  — Generate AI image in manga style
║ 🤖 .monochrome  — Generate AI image in monochrome style
║ 🤖 .papercraftkirigami  — Generate AI image in papercraft kirigami style
║ 🤖 .papercraftpapermache  — Generate AI image in papercraft paper mache style
║ 🤖 .papercraftpaperquilling  — Generate AI image in papercraft paper quilling style
║ 🤖 .photoedit  — 🎨 Edit a photo with AI (reply to image with prompt)
║ 🤖 .photoedit2  — 🖼️ Edit photo with GPT model (reply to image with prompt)
║ 🤖 .photoedit3  — ✨ Edit photo with advanced models (reply to image)
║ 🤖 .pixelart  — Generate AI image in pixel art style
║ 🤖 .pointillism  — Generate AI image in pointillism style
║ 🤖 .popart  — Generate AI image in pop art style
║ 🤖 .psychedelic  — Generate AI image in psychedelic style
║ 🤖 .stainedglass  — Generate AI image in stained glass style
║ 🤖 .sumiesymbolic  — Generate AI image in sumi-e symbolic style
║ 🤖 .summarize  — 📝 Summarize a long text
║ 🤖 .surrealpainting  — Generate AI image in surreal painting style
║ 🤖 .tlingitart  — Generate AI image in Tlingit art style
║ 🤖 .typography  — Generate AI image in typography style
║ 🤖 .vangogh  — Generate AI image in Van Gogh style
║ 🤖 .vocalremover  — 🎙️ Separate vocals from a song (reply to audio or provide URL)
║ 🤖 .vocalremover2  — 🎚️ Vocal remover v2 (original + vocals + instrumental)
║ 🤖 .watercolor  — Generate AI image in watercolor style
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🎌  *ANIME COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 😤 .animebite   — Bite someone
║ 💃 .animedance  — Dance anime
║ 😊 .animehappy  — Happy anime
║ 👅 .animelick   — Lick someone
║ 👉 .animepoke   — Poke someone
║ 😄 .animesmile  — Smile anime
║ 😏 .animesmug   — Smug anime
║ 🤗 .hug         — Hug someone
║ 💋 .kiss        — Kiss someone
║ 👋 .slap        — Slap someone
║ 😢 .cry         — Cry anime
║ 👋 .wave        — Wave anime
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🎮  *GAMES COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 🪙 .coin       — Flip a coin
║ 🎲 .dice       — Roll a dice
║ 🎮 .tictactoe  — Play Tic Tac Toe
║ 🧮 .math       — Math challenge
║ 🎯 .guess      — Guess the number
║ 🎮 .hangman    — Play Hangman
║ 😀 .emojiquiz  — Emoji quiz
║ ❓ .trivia     — Random trivia
║ 🪨 .rps        — Rock Paper Scissors
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🖼️   *CANVAS COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 😿 .sadcat    — Sad cat meme
║ 🎯 .wanted    — Wanted poster
║ 📱 .nokia     — Nokia message
║ 📢 .adpic     — Ad picture
║ 🌫️  .blur      — Blur image
║ ⚠️  .caution   — Caution sign
║ ⬛ .greyscale — Greyscale image
║ 🔄 .invert    — Invert image
║ 🔫 .gun       — Gun image
║ 🔒 .jail      — Jail image
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  ✍️   *E-PHOTO COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 💥 .glitchtext    — Glitch text effect
║ ✍️  .writetext     — Write text effect
║ ✨ .advancedglow  — Advanced glow effect
║ 🔤 .typographytext — Typography effect
║ 💫 .neonglitch    — Neon glitch effect
║ 🎌 .flagtext      — Flag text effect
║ 💡 .glowingtext   — Glowing text
║ 🌊 .underwatertext — Underwater text
║ 🏷️  .logomaker     — Logo maker
║ 🌈 .gradienttext  — Gradient text
║ 👑 .luxurygold    — Luxury gold text
║ 👑 .royaltext     — Royal text effect
║ 🌌 .galaxystyle   — Galaxy style text
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🐦  *TWEET COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 💻 .zuck         — Mark Zuckerberg tweet
║ ⚽ .ronaldo      — Cristiano Ronaldo tweet
║ 💰 .billgates    — Bill Gates tweet
║ 🚀 .elonmusk     — Elon Musk tweet
║ 🎵 .justinbieber — Justin Bieber tweet
║ 🇺🇸 .donaldtrump  — Donald Trump tweet
║ 🇺🇸 .joebiden     — Joe Biden tweet
║ 💪 .therock      — The Rock tweet
║ 🎤 .rihanna      — Rihanna tweet
║ 🎵 .taylorswift  — Taylor Swift tweet
║ 🎬 .tomcruise    — Tom Cruise tweet
║ 🕷️  .tomholland   — Tom Holland tweet
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  🖼️   *RANDOM PIC COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 🐕 .dog      — Random dog pic
║ 🦊 .fox      — Random fox pic
║ 🐈 .cat      — Random cat pic
║ 💕 .waifu    — Random waifu pic
║ 🎮 .freefire — Free Fire player info (UID required)
╚══════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━
  📱  *IPHONE COMMANDS*
━━━━━━━━━━━━━━━━━━━━━━━━━━━
╔══════════════════════════════╗
║ 📱 .iphonealert — iPhone notification
╚══════════════════════════════╝

▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
💀 Total Commands : 406
© Powered by UZAIR X ALONE MD BOT
🇵🇰 Made in Pakistan 🇵🇰
▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓

> ☠️ *𝑫𝑬𝑽𝑬𝑳𝑶𝑷𝑬𝑹 : 𝑼𝒁𝑨𝑰𝑹* ☠️`;

  const premiumMenuText = formatPremiumMenu(menuText);

  const contextInfo = {
    forwardingScore: 999,
    isForwarded: true,
    forwardedNewsletterMessageInfo: {
      newsletterJid: '120363408257827053@newsletter',
      serverMessageId: 143,
      newsletterName: 'UZAIR X ALONE MD BOT'
    }
  };

  const menuImagePath = path.resolve(config.assets.menuImage);
  const menuAudioPath = path.resolve(config.assets.menuAudio);

  if (fs.existsSync(menuImagePath)) {
    await sock.sendMessage(from, {
      image: fs.readFileSync(menuImagePath),
      caption: '⚡ *UZAIR MD BOT — Full command menu*',
      contextInfo: contextInfo
    }, { quoted: msg });
  }

  await sock.sendMessage(from, {
    text: premiumMenuText,
    contextInfo: contextInfo
  }, { quoted: msg });

  if (fs.existsSync(menuAudioPath)) {
    await sock.sendMessage(from, {
      audio: fs.readFileSync(menuAudioPath),
      mimetype: 'audio/mp4',
      ptt: false,
    }, { quoted: msg });
  }

  await react('✅');
};

module.exports = { run, formatPremiumMenu };

