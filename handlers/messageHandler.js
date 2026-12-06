'use strict';

// ─── Core Imports ───────────────────────────────────────────────
const fs     = require('fs');
const path   = require('path');
const config = require('../config/config');
const logger = require('../utils/logger');
const { checkRateLimit } = require('../middleware/auth');

// ─── Fixed Command Imports (ye hamesha load honge) ─────────────
const menuCmd        = require('../commands/menu');
const generalCmd     = require('../commands/general');
const groupCmd       = require('../commands/group');
const stickerCmd     = require('../commands/sticker');
const downloaderCmd  = require('../commands/downloader');
const funCmd         = require('../commands/fun');
const ccgenCmd       = require('../commands/ccgen');
const utilityCmd     = require('../commands/utility');
const searchCmd      = require('../commands/search');
const imageSearchCmd = require('../commands/image');
const mediaConvertCmd = require('../commands/media-conversion');
const mediaCmd       = require('../commands/media');
const songCmd        = require('../commands/song');
const ytmp4Cmd       = require('../commands/ytmp4');
const adminCmd       = require('../commands/admin');
const restrictCmd    = require('../commands/restrict');
const installCmd     = require('../commands/install');
const wormgptCmd     = require('../commands/wormgpt');
const chatbotCmd     = require('../commands/chatbot');
const wallpaperCmd   = require('../commands/wallpaper');
const claudeCmd      = require('../commands/claude');
const jidCmd         = require('../commands/jid');
const hdCmd          = require('../commands/hd');
const sstatusCmd     = require('../commands/sstatus');
const antikeywordCmd = require('../commands/antikeyword');
const boomCmd        = require('../commands/boom');
const hackCmd        = require('../commands/hack');
const apkCmd         = require('../commands/apk');
const capcutCmd      = require('../commands/capcut');
const gdriveCmd      = require('../commands/gdrive');
const teraboxCmd     = require('../commands/terabox');
const mediafireCmd   = require('../commands/mediafire');
const pinterestCmd   = require('../commands/pinterest');
const qrCmd          = require('../commands/qr');
const getcidCmd      = require('../commands/getcid');
const phoneinfoCmd   = require('../commands/phoneinfo');
const sswebCmd       = require('../commands/ssweb');
const numberinfoCmd  = require('../commands/numberinfo');

// ─── UZAIR MD: Imported from ProBoy-MD (100 new commands) ──────
const cmd_3dlogoProboyCmd = require('../commands/3dlogo');
const adorablekawaiiProboyCmd = require('../commands/adorablekawaii');
const adviceProboyCmd = require('../commands/advice');
const aiProboyCmd = require('../commands/ai');
const aicodeProboyCmd = require('../commands/aicode');
const alcoholinkProboyCmd = require('../commands/alcoholink');
const anticallProboyCmd = require('../commands/anticall');
const attpProboyCmd = require('../commands/attp');
const bfsdayProboyCmd = require('../commands/bfsday');
const blackboxProboyCmd = require('../commands/blackbox');
const buttonProboyCmd = require('../commands/button');
const calcProboyCmd = require('../commands/calc');
const caricatureProboyCmd = require('../commands/caricature');
const christmasProboyCmd = require('../commands/christmas');
const clockProboyCmd = require('../commands/clock');
const coloredpencilartProboyCmd = require('../commands/coloredpencilart');
const comicProboyCmd = require('../commands/comic');
const complimentProboyCmd = require('../commands/compliment');
const crossstitchingProboyCmd = require('../commands/crossstitching');
const cubistProboyCmd = require('../commands/cubist');
const defineProboyCmd = require('../commands/define');
const downloadProboyCmd = require('../commands/download');
const drippingpaintsplatterProboyCmd = require('../commands/drippingpaintsplatter');
const explainProboyCmd = require('../commands/explain');
const faceProboyCmd = require('../commands/face');
const fathersdayProboyCmd = require('../commands/fathersday');
const fauvismProboyCmd = require('../commands/fauvism');
const flirtProboyCmd = require('../commands/flirt');
const forwardProboyCmd = require('../commands/forward');
const funfactProboyCmd = require('../commands/funfact');
const futuristicretrocyberpunkProboyCmd = require('../commands/futuristicretrocyberpunk');
const gayrateProboyCmd = require('../commands/gayrate');
const generatestickerProboyCmd = require('../commands/generatesticker');
const gfsdayProboyCmd = require('../commands/gfsday');
const ginfoProboyCmd = require('../commands/ginfo');
const goodnightProboyCmd = require('../commands/goodnight');
const graffitiProboyCmd = require('../commands/graffiti');
const gratitudeProboyCmd = require('../commands/gratitude');
const groupjidsProboyCmd = require('../commands/groupjids');
const halloweenProboyCmd = require('../commands/halloween');
const handProboyCmd = require('../commands/hand');
const heartbeatProboyCmd = require('../commands/heartbeat');
const heartbreakProboyCmd = require('../commands/heartbreak');
const igProboyCmd = require('../commands/ig');
const imgProboyCmd = require('../commands/img');
const inkdrippingProboyCmd = require('../commands/inkdripping');
const insultProboyCmd = require('../commands/insult');
const jioProboyCmd = require('../commands/jio');
const lineartProboyCmd = require('../commands/lineart');
const lockgsProboyCmd = require('../commands/lockgs');
const lovequotesProboyCmd = require('../commands/lovequotes');
const lowpolyProboyCmd = require('../commands/lowpoly');
const mangaProboyCmd = require('../commands/manga');
const memesearchProboyCmd = require('../commands/memesearch');
const monochromeProboyCmd = require('../commands/monochrome');
const moon2ProboyCmd = require('../commands/moon2');
const mothersdayProboyCmd = require('../commands/mothersday');
const motivationProboyCmd = require('../commands/motivation');
const newyearProboyCmd = require('../commands/newyear');
const npmProboyCmd = require('../commands/npm');
const numlistProboyCmd = require('../commands/numlist');
const obfuscateProboyCmd = require('../commands/obfuscate');
const onlineProboyCmd = require('../commands/online');
const papercraftkirigamiProboyCmd = require('../commands/papercraftkirigami');
const papercraftpapermacheProboyCmd = require('../commands/papercraftpapermache');
const papercraftpaperquillingProboyCmd = require('../commands/papercraftpaperquilling');
const photoeditProboyCmd = require('../commands/photoedit');
const photoedit2ProboyCmd = require('../commands/photoedit2');
const photoedit3ProboyCmd = require('../commands/photoedit3');
const piesProboyCmd = require('../commands/pies');
const pixelartProboyCmd = require('../commands/pixelart');
const pointillismProboyCmd = require('../commands/pointillism');
const popartProboyCmd = require('../commands/popart');
const psychedelicProboyCmd = require('../commands/psychedelic');
const quotesProboyCmd = require('../commands/quotes');
const rollProboyCmd = require('../commands/roll');
const saveProboyCmd = require('../commands/save');
const setprefixProboyCmd = require('../commands/setprefix');
const simageProboyCmd = require('../commands/simage');
const stainedglassProboyCmd = require('../commands/stainedglass');
const stupidProboyCmd = require('../commands/stupid');
const sumiesymbolicProboyCmd = require('../commands/sumiesymbolic');
const summarizeProboyCmd = require('../commands/summarize');
const surrealpaintingProboyCmd = require('../commands/surrealpainting');
const taggroupsProboyCmd = require('../commands/taggroups');
const takeProboyCmd = require('../commands/take');
const thankyouProboyCmd = require('../commands/thankyou');
const tlingitartProboyCmd = require('../commands/tlingitart');
const typographyProboyCmd = require('../commands/typography');
const uninstallProboyCmd = require('../commands/uninstall');
const unlockgsProboyCmd = require('../commands/unlockgs');
const valentineProboyCmd = require('../commands/valentine');
const vangoghProboyCmd = require('../commands/vangogh');
const vcfProboyCmd = require('../commands/vcf');
const viewonce2ProboyCmd = require('../commands/viewonce2');
const vocalremoverProboyCmd = require('../commands/vocalremover');
const vocalremover2ProboyCmd = require('../commands/vocalremover2');
const wallpapersProboyCmd = require('../commands/wallpapers');
const watercolorProboyCmd = require('../commands/watercolor');
const ytProboyCmd = require('../commands/yt');

// ─── UZAIR MD: Imported from HiraaMD (103 new commands) ──────
const addpremHiraCmd = require('../commands/addprem');
const animeHiraCmd = require('../commands/anime');
const animequoteHiraCmd = require('../commands/animequote');
const ashHiraCmd = require('../commands/ash');
const autoswviewHiraCmd = require('../commands/autoswview');
const awesomecheckHiraCmd = require('../commands/awesomecheck');
const beautifulcheckHiraCmd = require('../commands/beautifulcheck');
const blackHiraCmd = require('../commands/black');
const blueHiraCmd = require('../commands/blue');
const brightskyblueHiraCmd = require('../commands/brightskyblue');
const buypremiumHiraCmd = require('../commands/buypremium');
const canHiraCmd = require('../commands/can');
const charactercheckHiraCmd = require('../commands/charactercheck');
const chocolateHiraCmd = require('../commands/chocolate');
const coupleppHiraCmd = require('../commands/couplepp');
const cyanHiraCmd = require('../commands/cyan');
const dHiraCmd = require('../commands/d');
const dalleHiraCmd = require('../commands/dalle');
const darkblueHiraCmd = require('../commands/darkblue');
const darkgrayHiraCmd = require('../commands/darkgray');
const darkgreenHiraCmd = require('../commands/darkgreen');
const darkishgrayHiraCmd = require('../commands/darkishgray');
const darkishgreenHiraCmd = require('../commands/darkishgreen');
const darkishpurpleHiraCmd = require('../commands/darkishpurple');
const darkishredHiraCmd = require('../commands/darkishred');
const darkmagentaHiraCmd = require('../commands/darkmagenta');
const darkorangeHiraCmd = require('../commands/darkorange');
const darkpurpleHiraCmd = require('../commands/darkpurple');
const darkredHiraCmd = require('../commands/darkred');
const dbinaryHiraCmd = require('../commands/dbinary');
const deeppinkHiraCmd = require('../commands/deeppink');
const downvoteHiraCmd = require('../commands/downvote');
const ebinaryHiraCmd = require('../commands/ebinary');
const fliptextHiraCmd = require('../commands/fliptext');
const friendHiraCmd = require('../commands/friend');
const fuchsiaHiraCmd = require('../commands/fuchsia');
const getsessionHiraCmd = require('../commands/getsession');
const githubstalkHiraCmd = require('../commands/githubstalk');
const goldHiraCmd = require('../commands/gold');
const goldenrodHiraCmd = require('../commands/goldenrod');
const greenHiraCmd = require('../commands/green');
const sayHiraCmd = require('../commands/say');
const handsomecheckHiraCmd = require('../commands/handsomecheck');
const happymodHiraCmd = require('../commands/happymod');
const hapusabsenHiraCmd = require('../commands/hapusabsen');
const hotpinkHiraCmd = require('../commands/hotpink');
const howHiraCmd = require('../commands/how');
const idHiraCmd = require('../commands/id');
const igvideoHiraCmd = require('../commands/igvideo');
const myipHiraCmd = require('../commands/myip');
const isHiraCmd = require('../commands/is');
const lightblueHiraCmd = require('../commands/lightblue');
const lightpinkHiraCmd = require('../commands/lightpink');
const lightskyblueHiraCmd = require('../commands/lightskyblue');
const listapkHiraCmd = require('../commands/listapk');
const listimageHiraCmd = require('../commands/listimage');
const listownerHiraCmd = require('../commands/listowner');
const listpdfHiraCmd = require('../commands/listpdf');
const listpremHiraCmd = require('../commands/listprem');
const listvideoHiraCmd = require('../commands/listvideo');
const listvnHiraCmd = require('../commands/listvn');
const listzipHiraCmd = require('../commands/listzip');
const magentaHiraCmd = require('../commands/magenta');
const mossgreenHiraCmd = require('../commands/mossgreen');
const navyblueHiraCmd = require('../commands/navyblue');
const obfusHiraCmd = require('../commands/obfus');
const orangeHiraCmd = require('../commands/orange');
const orangeredHiraCmd = require('../commands/orangered');
const peachpuffHiraCmd = require('../commands/peachpuff');
const pickuplineHiraCmd = require('../commands/pickupline');
const pinkHiraCmd = require('../commands/pink');
const pollHiraCmd = require('../commands/poll');
const quranHiraCmd = require('../commands/quran');
const reactHiraCmd = require('../commands/react');
const redHiraCmd = require('../commands/red');
const rentbotHiraCmd = require('../commands/rentbot');
const requestHiraCmd = require('../commands/request');
const ringtoneHiraCmd = require('../commands/ringtone');
const runtimeHiraCmd = require('../commands/runtime');
const salmonHiraCmd = require('../commands/salmon');
const seagreenHiraCmd = require('../commands/seagreen');
const sendcontactHiraCmd = require('../commands/sendcontact');
const skyblueHiraCmd = require('../commands/skyblue');
const sound1HiraCmd = require('../commands/sound1');
const stopjadibotHiraCmd = require('../commands/stopjadibot');
const styleHiraCmd = require('../commands/style');
const tanHiraCmd = require('../commands/tan');
const tealHiraCmd = require('../commands/teal');
const tiktokaudioHiraCmd = require('../commands/tiktokaudio');
const tiktokstalkHiraCmd = require('../commands/tiktokstalk');
const totalfeatureHiraCmd = require('../commands/totalfeature');
const upvoteHiraCmd = require('../commands/upvote');
const violetHiraCmd = require('../commands/violet');
const voteHiraCmd = require('../commands/vote');
const whatHiraCmd = require('../commands/what');
const wheatHiraCmd = require('../commands/wheat');
const whenHiraCmd = require('../commands/when');
const whereHiraCmd = require('../commands/where');
const whiteHiraCmd = require('../commands/white');
const wikimediaHiraCmd = require('../commands/wikimedia');
const yellowHiraCmd = require('../commands/yellow');
const ytsHiraCmd = require('../commands/yts');
const ytvideoHiraCmd = require('../commands/ytvideo');

const { checkAntiLink }    = require('../utils/antilink');
const { checkAntiKeyword } = require('../utils/antikeyword');
const { handleChatbot }    = require('../commands/chatbot');
const db                   = require('../database/db');
const { buildQuotedMessage } = require('../utils/quoted');
const { storeMessageForAntidelete, handleDeletedMessage, antidelete } = require('../commands/antidelete');
const { vv }               = require('../commands/viewonce');

// Load legacy standalone plugins as a fallback so menu commands are not silently ignored.
const pluginCommands = new Map();
const blockedPluginCommands = new Set(['smsbomber', 'smsbomb', 'bombsms', 'sms', 'bomb']);
for (const filename of fs.readdirSync(path.join(__dirname, '../commands')).filter(name => name.endsWith('.js'))) {
  try {
    const plugin = require(path.join(__dirname, '../commands', filename));
    if (typeof plugin?.execute !== 'function') continue;
    const names = [plugin.name || path.basename(filename, '.js'), ...(plugin.aliases || []), path.basename(filename, '.js')];
    for (const name of names) {
      const normalized = String(name).toLowerCase();
      if (normalized && !pluginCommands.has(normalized)) pluginCommands.set(normalized, plugin);
    }
  } catch (err) {
    logger.warn(`Plugin not loaded (${filename}): ${err.message}`);
  }
}

// ─── ID Tracking ────────────────────────────────────────────────
const botProcessedIds = new Map();
const MAX_PROCESSED   = 2000;
const BOT_START_TIME  = Math.floor(Date.now() / 1000) - 30;

// ─── Owner Map ───────────────────────────────────────────────────
const ownerMap  = new Map();
const botNames  = new Map();

const setBotName = (botNum, name) => botNames.set(botNum.replace(/[^0-9]/g, ''), name);
const getBotName = (botNum)       => botNames.get(botNum.replace(/[^0-9]/g, '')) || 'AMMAR MD';

const addOwner = (botNum, identifier) => {
  const b = botNum.replace(/[^0-9]/g, '');
  const i = identifier.replace(/[^0-9]/g, '');
  if (!b || !i) return;
  if (!ownerMap.has(b)) ownerMap.set(b, new Set());
  ownerMap.get(b).add(i);
};
const setOwner          = (botNum, ownerNum) => addOwner(botNum, ownerNum);
const addOwnerLID       = (botNum, lid)      => addOwner(botNum, lid);
const removeSecondOwner = (botNum, identifier) => {
  const b = botNum.replace(/[^0-9]/g, '');
  const i = identifier.replace(/[^0-9]/g, '');
  if (ownerMap.has(b)) ownerMap.get(b).delete(i);
};

// ─── Main Message Handler ────────────────────────────────────────
const handleMessage = async (sock, m, botNum) => {
  const msg = m.messages?.[0];
  if (!msg || !msg.message) return;

  // ── Duplicate check ──
  if (!botProcessedIds.has(botNum)) botProcessedIds.set(botNum, new Set());
  const processedMsgIds = botProcessedIds.get(botNum);
  const msgId     = msg.key?.id;
  const remoteJid = msg.key?.remoteJid;
  const uniqueKey = `${remoteJid}:${msgId}`;
  if (uniqueKey) {
    if (processedMsgIds.has(uniqueKey)) return;
    processedMsgIds.add(uniqueKey);
    if (processedMsgIds.size > MAX_PROCESSED) {
      const first = processedMsgIds.values().next().value;
      processedMsgIds.delete(first);
    }
  }

  // ── Timestamp check ──
  const msgTimestamp = msg.messageTimestamp
    ? (typeof msg.messageTimestamp === 'object' ? msg.messageTimestamp.low : msg.messageTimestamp)
    : null;
  if (msgTimestamp && msgTimestamp < BOT_START_TIME) return;

  // ── Message type ──
  const type = Object.keys(msg.message)[0];
  if (['senderKeyDistributionMessage', 'reactionMessage', 'ephemeralSettingControl'].includes(type)) return;
  if (type === 'protocolMessage') {
    const subType = msg.message.protocolMessage?.type;
    if (subType === 0 || subType === 5) {
      await handleDeletedMessage(sock, msg, botNum).catch(() => {});
    }
    return;
  }

  const from    = msg.key.remoteJid;
  const isGroup = from?.endsWith('@g.us');

  if (isGroup && msg.key.fromMe) {
    const rb = msg.message?.conversation || msg.message?.extendedTextMessage?.text || '';
    if (!rb.startsWith(config.prefix)) return;
  }
  if (!isGroup && msg.key.fromMe) {
    const rb = msg.message?.conversation || msg.message?.extendedTextMessage?.text || '';
    if (!rb.startsWith(config.prefix)) return;
  }

  // ── Body ──
  const body =
    msg.message?.conversation ||
    msg.message?.extendedTextMessage?.text ||
    msg.message?.imageMessage?.caption ||
    msg.message?.videoMessage?.caption ||
    msg.message?.documentMessage?.caption ||
    msg.message?.buttonsResponseMessage?.selectedDisplayText ||
    msg.message?.listResponseMessage?.title || '';

  if (!body && !['imageMessage','videoMessage','audioMessage','stickerMessage','documentMessage'].includes(type)) return;

  // ── Sender ──
  let sender;
  if (isGroup) {
    sender = msg.key.participant || msg.key.remoteJid;
  } else {
    sender = msg.key.fromMe ? `${botNum}@s.whatsapp.net` : msg.key.remoteJid;
  }

  const cleanBotNum = botNum.replace(/[^0-9]/g, '');
  const toDigits    = (val) => (val || '').toString().replace(/:\d+(?=@|$)/g, '').replace(/[^0-9]/g, '');

  const senderDigits      = toDigits(sender);
  const participantDigits = toDigits(msg.key.participant);
  const fromDigits        = toDigits(from);

  const mainOwner    = toDigits(db.getMainOwner(cleanBotNum));
  const secondOwners = (db.getSecondOwners(cleanBotNum) || []).map(toDigits);

  const ownerMapEntries = ownerMap.get(cleanBotNum) || new Set();
  const isMapOwner = [...ownerMapEntries].some(o => {
    const d = toDigits(o);
    return d === senderDigits || d === participantDigits;
  });

  const isOwner = msg.key.fromMe === true ||
    (Boolean(mainOwner) && (senderDigits === mainOwner || participantDigits === mainOwner || fromDigits === mainOwner)) ||
    secondOwners.includes(senderDigits) || secondOwners.includes(participantDigits) ||
    secondOwners.includes(fromDigits) || isMapOwner;

  let isContactOwner = false;
  if (!isOwner && isGroup && msg.key.participant) {
    try {
      const meta = await sock.groupMetadata(from).catch(() => null);
      if (meta?.participants) {
        for (const p of meta.participants) {
          const pDigits = toDigits(p.id);
          const pLid    = toDigits(p.lid || '');
          if (
            (pDigits === senderDigits || pLid === senderDigits) &&
            ((Boolean(mainOwner) && (pDigits === mainOwner || pLid === mainOwner)) ||
             secondOwners.includes(pDigits) || secondOwners.includes(pLid))
          ) { isContactOwner = true; break; }
        }
      }
    } catch {}
  }

  const finalIsOwner = isOwner || isContactOwner;
  const isRestricted = db.isRestricted(sender, cleanBotNum) || db.isRestricted(senderDigits, cleanBotNum);
  const mode         = db.getBotMode(cleanBotNum);

  storeMessageForAntidelete(sock, msg, botNum).catch(() => {});

  // ── Non-command messages ──
  if (!body.startsWith(config.prefix)) {
    if (isGroup && body) {
      await checkAntiLink(sock, msg, from, sender, body, botNum, finalIsOwner).catch(() => {});
      await checkAntiKeyword(sock, msg, from, sender, body, botNum, finalIsOwner).catch(() => {});
    }
    await handleChatbot(sock, msg, from, sender, body, botNum, isGroup, finalIsOwner).catch(() => {});
    return;
  }

  if (mode === 'private' && !finalIsOwner) return;
  if (isRestricted && !finalIsOwner)       return;

  const args    = body.slice(config.prefix.length).trim().split(/\s+/);
  const command = args.shift()?.toLowerCase();
  if (!command) return;

  const groupMetadata = isGroup ? await sock.groupMetadata(from).catch(() => null) : null;
  const participants = groupMetadata?.participants || [];
  const findParticipant = (jid) => participants.find(p => p.id === jid || p.lid === jid || toDigits(p.id) === toDigits(jid));
  const senderParticipant = findParticipant(sender);
  const botParticipant = findParticipant(sock.user?.id || `${cleanBotNum}@s.whatsapp.net`);
  const normalizeJid = (jid) => (jid || '').toString().split('@')[0].split(':')[0].replace(/[^0-9]/g, '');

  // ── ctx object ──
  const ctx = {
    sock, msg, from, sender, senderDigits,
    isGroup, isOwner: finalIsOwner, body, botNum, cleanBotNum, type, args, command,
    quoted: buildQuotedMessage(msg), groupMetadata, participants,
    isAdmins: ['admin', 'superadmin'].includes(senderParticipant?.admin),
    isBotAdmins: ['admin', 'superadmin'].includes(botParticipant?.admin),
    utils: {
      normalizeJid,
      normalizeJidWithLid: (jid) => jid,
    },
    database: {
      getGlobalSetting: (key) => db.getSetting(key, cleanBotNum),
      setGlobalSetting: (key, value) => db.setSetting(key, value, cleanBotNum),
    },
    config,
    reply: (text, opts) => sock.sendMessage(from, { text: String(text) }, isGroup ? { quoted: msg, ...opts } : { ...opts }),
    react: (emoji) => sock.sendMessage(from, { react: { text: emoji, key: msg.key } }),
  };

  if (!finalIsOwner && !checkRateLimit(senderDigits)) {
    return ctx.reply('⏳ Too many commands. Wait a moment.');
  }

  logger.cmd(senderDigits, command, args);

  try {
    // ════════════════════════════════════════════════
    // STEP 1: Static switch case (existing commands)
    // ════════════════════════════════════════════════
    let handled = true;

    switch (command) {
      // General
      case 'menu': case 'help': case 'start': await menuCmd.run(ctx); break;
      case 'ping':   await generalCmd.ping(ctx);   break;
      case 'info':   await generalCmd.info(ctx);   break;
      case 'alive':  await generalCmd.alive(ctx);  break;
      case 'speed':  await generalCmd.speed(ctx);  break;
      case 'uptime': await generalCmd.uptime(ctx); break;
      case 'owner':  await generalCmd.owner(ctx);  break;
      case 'pair':   await generalCmd.pair(ctx);   break;

      // Group
      case 'kick':      await groupCmd.kick(ctx);      break;
      case 'add':       await groupCmd.add(ctx);       break;
      case 'promote':   await groupCmd.promote(ctx);   break;
      case 'demote':    await groupCmd.demote(ctx);    break;
      case 'mute':      await groupCmd.mute(ctx);      break;
      case 'unmute':    await groupCmd.unmute(ctx);    break;
      case 'tagall':    await groupCmd.tagall(ctx);    break;
      case 'hidetag':   await groupCmd.hidetag(ctx);   break;
      case 'groupinfo': await groupCmd.groupinfo(ctx); break;
      case 'setname':   await groupCmd.setname(ctx);   break;
      case 'setdesc':   await groupCmd.setdesc(ctx);   break;
      case 'linkgc':    await groupCmd.linkgc(ctx);    break;
      case 'revokegc':  await groupCmd.revokegc(ctx);  break;
      case 'antilink':  await groupCmd.antilink(ctx);  break;
      case 'antikeyword': await antikeywordCmd.antikeyword(ctx); break;

      // Sticker
      case 'sticker': case 's': await stickerCmd.sticker(ctx); break;
      case 'toimg':       await stickerCmd.toimg(ctx);       break;
      case 'stickerinfo': await stickerCmd.stickerinfo(ctx); break;
      case 'emojimix':    await stickerCmd.emojimix(ctx);    break;

      // Media
      case 'play':              await mediaCmd.play(ctx);  break;
      case 'song':              await songCmd.execute(ctx); break;
      case 'video':             await mediaCmd.video(ctx);  break;
      case 'gif':               await mediaCmd.gif(ctx);    break;
      case 'tomp3':             await mediaCmd.tomp3(ctx);  break;

      // Downloader
      case 'ytmp3':                    await songCmd.execute(ctx);          break;
      case 'ytmp4':                    await ytmp4Cmd.execute(ctx);          break;
      case 'tiktok': case 'tt':        await downloaderCmd.tiktok(ctx);     break;
      case 'instagram': case 'ig':     await downloaderCmd.instagram(ctx);  break;
      case 'facebook': case 'fb':      await downloaderCmd.facebook(ctx);   break;
      case 'twitter': case 'tw':       await downloaderCmd.twitter(ctx);    break;

      // Install — Owner only
      case 'install': case 'inst':
        if (!finalIsOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        await installCmd.execute(sock, msg, args, ctx); break;

      // Downloader Plugins
      case 'apk': case 'apkdownload': case 'getapk': case 'downloadapk':
        await apkCmd.execute(sock, msg, args, ctx); break;
      case 'capcut': case 'capcuttemplate':
        await capcutCmd.execute(sock, msg, args, ctx); break;
      case 'gdrive': case 'gd': case 'googledrive':
        await gdriveCmd.execute(sock, msg, args, ctx); break;
      case 'mediafire': case 'mf': case 'mfdl':
        await mediafireCmd.execute(sock, msg, args, ctx); break;
      case 'pinterest': case 'pin': case 'pindl':
        await pinterestCmd.execute(sock, msg, args, ctx); break;
      case 'terabox': case 'tb':
        await teraboxCmd.terabox(ctx); break;
      case 'qr': case 'qrcode': case 'generateqr': case 'makeqr':
        await qrCmd.execute(sock, msg, args, ctx); break;

      // Fun
      case 'joke':   await funCmd.joke(ctx);      break;
      case 'quote':  await funCmd.quote(ctx);     break;
      case 'fact':   await funCmd.fact(ctx);      break;
      case '8ball':  await funCmd.eightball(ctx); break;
      case 'dare':   await funCmd.dare(ctx);      break;
      case 'truth':  await funCmd.truth(ctx);     break;
      case 'ship':   await funCmd.ship(ctx);      break;
      case 'rate':   await funCmd.rate(ctx);      break;
      case 'son':    await funCmd.son(ctx);       break;

      // Fun Plugins
      case 'boom': case 'repeat': case 'spam': case 'unlimited':
        if (!finalIsOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        await boomCmd.execute(sock, msg, args, ctx); break;
      case 'hack':
        await hackCmd.execute(sock, msg, args, ctx); break;

      // AI
      case 'wormgpt': case 'wgpt': await wormgptCmd.wormgpt(ctx); break;
      case 'claude':              await claudeCmd.claude(ctx);    break;
      case 'hd':                  await hdCmd.hd(ctx);            break;

      // Utility
      case 'tts':                 await utilityCmd.tts(ctx);       break;
      case 'translate': case 'tr': await utilityCmd.translate(ctx); break;
      case 'calc':                await utilityCmd.calc(ctx);      break;
      case 'shorturl':            await utilityCmd.shorturl(ctx);  break;
      case 'reverse':             await utilityCmd.reverse(ctx);   break;
      case 'fancy':               await utilityCmd.fancy(ctx);     break;
      case 'wiki':                await utilityCmd.wiki(ctx);      break;
      case 'jid':                 await jidCmd.jid(ctx);           break;
      case 'sstatus':             await sstatusCmd.sstatus(ctx);   break;

      // Utility Plugins
      case 'getcid': case 'getchannelid': case 'cid': case 'channelid':
        await getcidCmd.execute(sock, msg, args, ctx); break;
      case 'phoneinfo': case 'phone': case 'phonespecs': case 'specs':
      case 'deviceinfo': case 'mobileinfo': case 'hp':
        await phoneinfoCmd.execute(sock, msg, args, ctx); break;
      case 'ssweb': case 'screenshot': case 'ss': case 'webss':
        await sswebCmd.execute(sock, msg, args, ctx); break;
      case 'numberinfo': case 'numinfo': case 'whonumber': case 'phonedata': case 'indiannumber':
        await numberinfoCmd.execute(sock, msg, args, ctx); break;

      // Search
      case 'togif': case 'toonce': case 'toviewonce': case 'tovn': case 'toptt':
      case 'toaudio': case 'toaud': case 'volaudio': case 'volvideo':
        await mediaConvertCmd.run(sock, msg, args, ctx); break;
      case 'google': case 'search': await searchCmd.google(ctx); break;
      case 'image': case 'img':     await imageSearchCmd.image(ctx); break;
      case 'lyrics':                await searchCmd.lyrics(ctx); break;
      case 'weather':               await searchCmd.weather(ctx); break;
      case 'wallpaper': case 'wp':  await wallpaperCmd.wallpaper(ctx); break;
      case 'siminfo': {
        const siminfoModule = require('../commands/siminfo');
        await siminfoModule.siminfo(ctx); break;
      }

      // Admin / Owner
      case 'broadcast': case 'bc': await adminCmd.broadcast(ctx);     break;
      case 'restart':              await adminCmd.restart(ctx);        break;
      case 'setppgc':              await adminCmd.setppgc(ctx);        break;
      case 'delete': case 'del':   await adminCmd.del(ctx);            break;
      case 'getpp':                await adminCmd.getpp(ctx);          break;
      case 'warn':                 await adminCmd.warn(ctx);           break;
      case 'resetwarn':            await adminCmd.resetwarn(ctx);      break;
      case 'afk':                  await adminCmd.afk(ctx);            break;
      case 'mode':                 await adminCmd.mode(ctx);           break;
      case 'gen':                  await ccgenCmd.ccgen(ctx);          break;
      case 'addowner':             await adminCmd.addowner(ctx);       break;
      case 'removeowner':          await adminCmd.removeowner(ctx);    break;
      case 'welcome':              await adminCmd.welcome(ctx);        break;
      case 'bye':                  await adminCmd.bye(ctx);            break;
      case 'pnotify':              await adminCmd.pnotify(ctx);        break;
      case 'dnotify':              await adminCmd.dnotify(ctx);        break;
      case 'restrict':             await restrictCmd.restrict(ctx);    break;
      case 'unrestrict':           await restrictCmd.unrestrict(ctx);  break;
      case 'vv': case 'viewonce':  await vv(ctx);                      break;
      case 'antidelete': case 'ad': await antidelete(ctx);             break;
      case 'chatbotgc': case 'chatbotgrp': await chatbotCmd.chatbotgc(ctx); break;
      case 'chatbotdm':            await chatbotCmd.chatbotdm(ctx);    break;
      case 'ffrank': {
        const ffinfoCmd = require('../commands/ffinfo');
        await ffinfoCmd.execute(sock, msg, args, ctx);
        break;
      }

      // ─── UZAIR MD: Imported from ProBoy-MD (100 new commands) ──────
      case '3dlogo': case 'logo3d': case 'genlogo': case 'logogen':
        await cmd_3dlogoProboyCmd.execute(ctx); break;
      case 'adorablekawaii': case 'adorable_kawaii':
        await adorablekawaiiProboyCmd.execute(ctx); break;
      case 'advice':
        await adviceProboyCmd.execute(ctx); break;
      case 'ai': case 'gpt': case 'ask': case 'chatgpt':
        await aiProboyCmd.execute(ctx); break;
      case 'aicode': case 'codechat': case 'ai6':
        await aicodeProboyCmd.execute(ctx); break;
      case 'alcoholink': case 'alcohol_ink':
        await alcoholinkProboyCmd.execute(ctx); break;
      case 'anticall':
        if (!finalIsOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        await anticallProboyCmd.execute(ctx); break;
      case 'attp': case 'ttp':
        await attpProboyCmd.execute(ctx); break;
      case 'bfsday':
        await bfsdayProboyCmd.execute(ctx); break;
      case 'blackbox': case 'bbox': case 'bb':
        await blackboxProboyCmd.execute(ctx); break;
      case 'button': case 'menubutton': case 'buttons':
        if (!finalIsOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        await buttonProboyCmd.execute(ctx); break;
      case 'calculate':
        await calcProboyCmd.execute(ctx); break;
      case 'caricature':
        await caricatureProboyCmd.execute(ctx); break;
      case 'christmas':
        await christmasProboyCmd.execute(ctx); break;
      case 'clock': case 'time':
        await clockProboyCmd.execute(ctx); break;
      case 'coloredpencilart': case 'colored_pencil_art':
        await coloredpencilartProboyCmd.execute(ctx); break;
      case 'comic':
        await comicProboyCmd.execute(ctx); break;
      case 'compliment': case 'praise':
        await complimentProboyCmd.execute(ctx); break;
      case 'crossstitching': case 'cross_stitching':
        await crossstitchingProboyCmd.execute(ctx); break;
      case 'cubist':
        await cubistProboyCmd.execute(ctx); break;
      case 'define': case 'urbandictionary': case 'ud': case 'dictionary': case 'meaning':
        await defineProboyCmd.execute(ctx); break;
      case 'download': case 'dl':
        await downloadProboyCmd.execute(ctx); break;
      case 'drippingpaintsplatter': case 'dripping_paint_splatter':
        await drippingpaintsplatterProboyCmd.execute(ctx); break;
      case 'explain': case 'eli5':
        await explainProboyCmd.execute(ctx); break;
      case 'face': case 'smiley':
        await faceProboyCmd.execute(ctx); break;
      case 'fathersday':
        await fathersdayProboyCmd.execute(ctx); break;
      case 'fauvism':
        await fauvismProboyCmd.execute(ctx); break;
      case 'flirt':
        await flirtProboyCmd.execute(ctx); break;
      case 'forward': case 'fwd': case 'sendto':
        if (!finalIsOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        await forwardProboyCmd.execute(ctx); break;
      case 'funfact': case 'factapi':
        await funfactProboyCmd.execute(ctx); break;
      case 'futuristicretrocyberpunk': case 'futuristic_retro_cyberpunk':
        await futuristicretrocyberpunkProboyCmd.execute(ctx); break;
      case 'gayrate': case 'gay':
        await gayrateProboyCmd.execute(ctx); break;
      case 'generatesticker':
        await generatestickerProboyCmd.execute(ctx); break;
      case 'gfsday':
        await gfsdayProboyCmd.execute(ctx); break;
      case 'ginfo':
        if (!isGroup) return ctx.reply('❌ Ye command sirf group mein use ho sakta hai!');
        await ginfoProboyCmd.execute(ctx); break;
      case 'goodnight':
        await goodnightProboyCmd.execute(ctx); break;
      case 'graffiti':
        await graffitiProboyCmd.execute(ctx); break;
      case 'gratitude':
        await gratitudeProboyCmd.execute(ctx); break;
      case 'groupjids': case 'gjids': case 'groups': case 'groupids':
        if (!finalIsOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        await groupjidsProboyCmd.execute(ctx); break;
      case 'halloween':
        await halloweenProboyCmd.execute(ctx); break;
      case 'hand': case 'gesture':
        await handProboyCmd.execute(ctx); break;
      case 'heartbeat':
        await heartbeatProboyCmd.execute(ctx); break;
      case 'heartbreak':
        await heartbreakProboyCmd.execute(ctx); break;
      case 'igdl':
        await igProboyCmd.execute(ctx); break;
      case 'googleimage': case 'imagesearch':
        await imgProboyCmd.execute(ctx); break;
      case 'inkdripping': case 'ink_dripping':
        await inkdrippingProboyCmd.execute(ctx); break;
      case 'insult': case 'insultme': case 'burn':
        await insultProboyCmd.execute(ctx); break;
      case 'jio': case 'network': case 'jionet':
        await jioProboyCmd.execute(ctx); break;
      case 'lineart': case 'line_art':
        await lineartProboyCmd.execute(ctx); break;
      case 'lockgs': case 'lockgsettings':
        if (!isGroup) return ctx.reply('❌ Ye command sirf group mein use ho sakta hai!');
        await lockgsProboyCmd.execute(ctx); break;
      case 'lovequotes': case 'lovequote':
        await lovequotesProboyCmd.execute(ctx); break;
      case 'lowpoly':
        await lowpolyProboyCmd.execute(ctx); break;
      case 'manga':
        await mangaProboyCmd.execute(ctx); break;
      case 'memesearch': case 'memes': case 'meme': case 'sm': case 'smeme': case 'gifsearch':
        await memesearchProboyCmd.execute(ctx); break;
      case 'monochrome':
        await monochromeProboyCmd.execute(ctx); break;
      case 'moon2': case 'moonemoji':
        await moon2ProboyCmd.execute(ctx); break;
      case 'mothersday':
        await mothersdayProboyCmd.execute(ctx); break;
      case 'motivation':
        await motivationProboyCmd.execute(ctx); break;
      case 'newyear':
        await newyearProboyCmd.execute(ctx); break;
      case 'npm': case 'npmi':
        await npmProboyCmd.execute(ctx); break;
      case 'numlist': case 'numbers': case 'members': case 'listnumbers':
        await numlistProboyCmd.execute(ctx); break;
      case 'obfuscate': case 'obf': case 'obfuscator':
        if (!finalIsOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        await obfuscateProboyCmd.execute(ctx); break;
      case 'online': case 'listonline': case 'whosonline':
        if (!isGroup) return ctx.reply('❌ Ye command sirf group mein use ho sakta hai!');
        await onlineProboyCmd.execute(ctx); break;
      case 'papercraftkirigami': case 'papercraft_kirigami':
        await papercraftkirigamiProboyCmd.execute(ctx); break;
      case 'papercraftpapermache': case 'papercraft_paper_mache':
        await papercraftpapermacheProboyCmd.execute(ctx); break;
      case 'papercraftpaperquilling': case 'papercraft_paper_quilling':
        await papercraftpaperquillingProboyCmd.execute(ctx); break;
      case 'photoedit': case 'pedit': case 'editphoto':
        await photoeditProboyCmd.execute(ctx); break;
      case 'photoedit2': case 'pedit2': case 'editphoto2': case 'gptphoto':
        await photoedit2ProboyCmd.execute(ctx); break;
      case 'photoedit3': case 'pedit3': case 'editphoto3': case 'aiphoto':
        await photoedit3ProboyCmd.execute(ctx); break;
      case 'pies': case 'pie': case 'india': case 'malaysia': case 'thailand': case 'china': case 'indonesia': case 'japan': case 'korea': case 'vietnam':
        await piesProboyCmd.execute(ctx); break;
      case 'pixelart': case 'pixel_art':
        await pixelartProboyCmd.execute(ctx); break;
      case 'pointillism':
        await pointillismProboyCmd.execute(ctx); break;
      case 'popart': case 'pop_art':
        await popartProboyCmd.execute(ctx); break;
      case 'psychedelic':
        await psychedelicProboyCmd.execute(ctx); break;
      case 'quotes': case 'quoteapi':
        await quotesProboyCmd.execute(ctx); break;
      case 'roll':
        await rollProboyCmd.execute(ctx); break;
      case 'save': case 'saver':
        await saveProboyCmd.execute(ctx); break;
      case 'setprefix': case 'prefix':
        if (!finalIsOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        await setprefixProboyCmd.execute(ctx); break;
      case 'simage': case 'stickertoimg': case 'sticker2img': case 'svideo':
        await simageProboyCmd.execute(ctx); break;
      case 'stainedglass': case 'stained_glass':
        await stainedglassProboyCmd.execute(ctx); break;
      case 'stupid':
        await stupidProboyCmd.execute(ctx); break;
      case 'sumiesymbolic': case 'sumi_e_symbolic':
        await sumiesymbolicProboyCmd.execute(ctx); break;
      case 'summarize': case 'sum': case 'summary': case 'tldr':
        await summarizeProboyCmd.execute(ctx); break;
      case 'surrealpainting': case 'surreal_painting':
        await surrealpaintingProboyCmd.execute(ctx); break;
      case 'taggroups': case 'sendtag': case 'taggrp':
        if (!finalIsOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        await taggroupsProboyCmd.execute(ctx); break;
      case 'take': case 'steal':
        await takeProboyCmd.execute(ctx); break;
      case 'thankyou':
        await thankyouProboyCmd.execute(ctx); break;
      case 'tlingitart': case 'tlingit_art':
        await tlingitartProboyCmd.execute(ctx); break;
      case 'typography':
        await typographyProboyCmd.execute(ctx); break;
      case 'uninstall': case 'removeplugin': case 'delplugin': case 'unload':
        if (!finalIsOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        await uninstallProboyCmd.execute(ctx); break;
      case 'unlockgs': case 'unlockgsettings':
        if (!isGroup) return ctx.reply('❌ Ye command sirf group mein use ho sakta hai!');
        await unlockgsProboyCmd.execute(ctx); break;
      case 'valentine': case 'valentines': case 'valentinesday':
        await valentineProboyCmd.execute(ctx); break;
      case 'vangogh': case 'van_gogh':
        await vangoghProboyCmd.execute(ctx); break;
      case 'vcf': case 'savecontact': case 'scontact': case 'savecontacts':
        if (!finalIsOwner) return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        await vcfProboyCmd.execute(ctx); break;
      case 'viewonce2': case 'vv2': case 'readvo2': case 'readvv': case 'vvprivate':
        await viewonce2ProboyCmd.execute(ctx); break;
      case 'vocalremover': case 'removevocals': case 'splitvocals': case 'vrm':
        await vocalremoverProboyCmd.execute(ctx); break;
      case 'vocalremover2': case 'removevocals2': case 'splitvocals2': case 'vrm2':
        await vocalremover2ProboyCmd.execute(ctx); break;
      case 'wallpapers': case 'hdwallpaper': case 'walpaper': case 'walpapers':
        await wallpapersProboyCmd.execute(ctx); break;
      case 'watercolor':
        await watercolorProboyCmd.execute(ctx); break;
      case 'yt': case 'youtube': case 'ytdl':
        await ytProboyCmd.execute(ctx); break;

      // ─── UZAIR MD: Imported from HiraaMD (103 new commands) ──────
      case 'addprem':
        await addpremHiraCmd.execute(ctx); break;
      case 'anime':
        await animeHiraCmd.execute(ctx); break;
      case 'animequote':
        await animequoteHiraCmd.execute(ctx); break;
      case 'ash':
        await ashHiraCmd.execute(ctx); break;
      case 'autoswview': case 'autostatusview':
        await autoswviewHiraCmd.execute(ctx); break;
      case 'awesomecheck': case 'greatcheck': case 'cutecheck': case 'lesbicheck': case 'lesbiancheck': case 'hornycheck': case 'prettycheck': case 'lovelycheck': case 'uglycheck':
        await awesomecheckHiraCmd.execute(ctx); break;
      case 'beautifulcheck':
        await beautifulcheckHiraCmd.execute(ctx); break;
      case 'black':
        await blackHiraCmd.execute(ctx); break;
      case 'blue':
        await blueHiraCmd.execute(ctx); break;
      case 'brightskyblue':
        await brightskyblueHiraCmd.execute(ctx); break;
      case 'buypremium': case 'premiumuser':
        await buypremiumHiraCmd.execute(ctx); break;
      case 'can':
        await canHiraCmd.execute(ctx); break;
      case 'charactercheck':
        await charactercheckHiraCmd.execute(ctx); break;
      case 'chocolate':
        await chocolateHiraCmd.execute(ctx); break;
      case 'couplepp': case 'ppcouple':
        await coupleppHiraCmd.execute(ctx); break;
      case 'cyan':
        await cyanHiraCmd.execute(ctx); break;
      case 'd':
        await dHiraCmd.execute(ctx); break;
      case 'dalle': case 'imagine':
        await dalleHiraCmd.execute(ctx); break;
      case 'darkblue':
        await darkblueHiraCmd.execute(ctx); break;
      case 'darkgray':
        await darkgrayHiraCmd.execute(ctx); break;
      case 'darkgreen':
        await darkgreenHiraCmd.execute(ctx); break;
      case 'darkishgray':
        await darkishgrayHiraCmd.execute(ctx); break;
      case 'darkishgreen':
        await darkishgreenHiraCmd.execute(ctx); break;
      case 'darkishpurple':
        await darkishpurpleHiraCmd.execute(ctx); break;
      case 'darkishred':
        await darkishredHiraCmd.execute(ctx); break;
      case 'darkmagenta':
        await darkmagentaHiraCmd.execute(ctx); break;
      case 'darkorange':
        await darkorangeHiraCmd.execute(ctx); break;
      case 'darkpurple':
        await darkpurpleHiraCmd.execute(ctx); break;
      case 'darkred':
        await darkredHiraCmd.execute(ctx); break;
      case 'dbinary':
        await dbinaryHiraCmd.execute(ctx); break;
      case 'deeppink':
        await deeppinkHiraCmd.execute(ctx); break;
      case 'downvote':
        await downvoteHiraCmd.execute(ctx); break;
      case 'ebinary':
        await ebinaryHiraCmd.execute(ctx); break;
      case 'fliptext':
        await fliptextHiraCmd.execute(ctx); break;
      case 'friend': case 'searchfriend':
        await friendHiraCmd.execute(ctx); break;
      case 'fuchsia':
        await fuchsiaHiraCmd.execute(ctx); break;
      case 'getsession':
        await getsessionHiraCmd.execute(ctx); break;
      case 'githubstalk':
        await githubstalkHiraCmd.execute(ctx); break;
      case 'gold':
        await goldHiraCmd.execute(ctx); break;
      case 'goldenrod':
        await goldenrodHiraCmd.execute(ctx); break;
      case 'green':
        await greenHiraCmd.execute(ctx); break;
      case 'say': case 'gtts':
        await sayHiraCmd.execute(ctx); break;
      case 'handsomecheck':
        await handsomecheckHiraCmd.execute(ctx); break;
      case 'happymod':
        await happymodHiraCmd.execute(ctx); break;
      case 'hapusabsen':
        await hapusabsenHiraCmd.execute(ctx); break;
      case 'hotpink':
        await hotpinkHiraCmd.execute(ctx); break;
      case 'how':
        await howHiraCmd.execute(ctx); break;
      case 'id':
        await idHiraCmd.execute(ctx); break;
      case 'igvideo': case 'igimage': case 'igvid': case 'igimg':
        await igvideoHiraCmd.execute(ctx); break;
      case 'myip': case 'ipbot':
        await myipHiraCmd.execute(ctx); break;
      case 'is':
        await isHiraCmd.execute(ctx); break;
      case 'lightblue':
        await lightblueHiraCmd.execute(ctx); break;
      case 'lightpink':
        await lightpinkHiraCmd.execute(ctx); break;
      case 'lightskyblue':
        await lightskyblueHiraCmd.execute(ctx); break;
      case 'listapk':
        await listapkHiraCmd.execute(ctx); break;
      case 'listimage':
        await listimageHiraCmd.execute(ctx); break;
      case 'listowner':
        await listownerHiraCmd.execute(ctx); break;
      case 'listpdf':
        await listpdfHiraCmd.execute(ctx); break;
      case 'listprem':
        await listpremHiraCmd.execute(ctx); break;
      case 'listvideo':
        await listvideoHiraCmd.execute(ctx); break;
      case 'listvn':
        await listvnHiraCmd.execute(ctx); break;
      case 'listzip':
        await listzipHiraCmd.execute(ctx); break;
      case 'magenta':
        await magentaHiraCmd.execute(ctx); break;
      case 'mossgreen':
        await mossgreenHiraCmd.execute(ctx); break;
      case 'navyblue':
        await navyblueHiraCmd.execute(ctx); break;
      case 'obfus':
        await obfusHiraCmd.execute(ctx); break;
      case 'orange':
        await orangeHiraCmd.execute(ctx); break;
      case 'orangered':
        await orangeredHiraCmd.execute(ctx); break;
      case 'peachpuff':
        await peachpuffHiraCmd.execute(ctx); break;
      case 'pickupline':
        await pickuplineHiraCmd.execute(ctx); break;
      case 'pink':
        await pinkHiraCmd.execute(ctx); break;
      case 'poll':
        await pollHiraCmd.execute(ctx); break;
      case 'quran':
        await quranHiraCmd.execute(ctx); break;
      case 'react':
        await reactHiraCmd.execute(ctx); break;
      case 'red':
        await redHiraCmd.execute(ctx); break;
      case 'rentbot':
        await rentbotHiraCmd.execute(ctx); break;
      case 'request': case 'reportbug':
        await requestHiraCmd.execute(ctx); break;
      case 'ringtone':
        await ringtoneHiraCmd.execute(ctx); break;
      case 'runtime':
        await runtimeHiraCmd.execute(ctx); break;
      case 'salmon':
        await salmonHiraCmd.execute(ctx); break;
      case 'seagreen':
        await seagreenHiraCmd.execute(ctx); break;
      case 'sendcontact': case 'sencontact':
        await sendcontactHiraCmd.execute(ctx); break;
      case 'skyblue':
        await skyblueHiraCmd.execute(ctx); break;
      case 'sound1': case 'sound2': case 'sound3': case 'sound4': case 'sound5': case 'sound6': case 'sound7': case 'sound8': case 'sound9': case 'sound10': case 'sound11': case 'sound12': case 'sound13': case 'sound14': case 'sound15': case 'sound16': case 'sound17': case 'sound18': case 'sound19': case 'sound20': case 'sound21': case 'sound22': case 'sound23': case 'sound24': case 'sound25': case 'sound26': case 'sound27': case 'sound28': case 'sound29': case 'sound30': case 'sound31': case 'sound32': case 'sound33': case 'sound34': case 'sound35': case 'sound36': case 'sound37': case 'sound38': case 'sound39': case 'sound40': case 'sound41': case 'sound42': case 'sound43': case 'sound44': case 'sound45': case 'sound46': case 'sound47': case 'sound48': case 'sound49': case 'sound50': case 'sound51': case 'sound52': case 'sound53': case 'sound54': case 'sound55': case 'sound56': case 'sound57': case 'sound58': case 'sound59': case 'sound60': case 'sound61': case 'sound62': case 'sound63': case 'sound64': case 'sound65': case 'sound66': case 'sound67': case 'sound68': case 'sound69': case 'sound70': case 'sound71': case 'sound72': case 'sound73': case 'sound74': case 'sound75': case 'sound76': case 'sound77': case 'sound78': case 'sound79': case 'sound80': case 'sound81': case 'sound82': case 'sound83': case 'sound84': case 'sound85': case 'sound86': case 'sound87': case 'sound88': case 'sound89': case 'sound90': case 'sound91': case 'sound92': case 'sound93': case 'sound94': case 'sound95': case 'sound96': case 'sound97': case 'sound98': case 'sound99': case 'sound100': case 'sound101': case 'sound102': case 'sound103': case 'sound104': case 'sound105': case 'sound106': case 'sound107': case 'sound108': case 'sound109': case 'sound110': case 'sound111': case 'sound112': case 'sound113': case 'sound114': case 'sound115': case 'sound116': case 'sound117': case 'sound118': case 'sound119': case 'sound120': case 'sound121': case 'sound122': case 'sound123': case 'sound124': case 'sound125': case 'sound126': case 'sound127': case 'sound128': case 'sound129': case 'sound130': case 'sound131': case 'sound132': case 'sound133': case 'sound134': case 'sound135': case 'sound136': case 'sound137': case 'sound138': case 'sound139': case 'sound140': case 'sound141': case 'sound142': case 'sound143': case 'sound144': case 'sound145': case 'sound146': case 'sound147': case 'sound148': case 'sound149': case 'sound150': case 'sound151': case 'sound152': case 'sound153': case 'sound154': case 'sound155': case 'sound156': case 'sound157': case 'sound158': case 'sound159': case 'sound160': case 'sound161':
        await sound1HiraCmd.execute(ctx); break;
      case 'stopjadibot':
        await stopjadibotHiraCmd.execute(ctx); break;
      case 'style':
        await styleHiraCmd.execute(ctx); break;
      case 'tan':
        await tanHiraCmd.execute(ctx); break;
      case 'teal':
        await tealHiraCmd.execute(ctx); break;
      case 'tiktokaudio':
        await tiktokaudioHiraCmd.execute(ctx); break;
      case 'tiktokstalk':
        await tiktokstalkHiraCmd.execute(ctx); break;
      case 'totalfeature': case 'totalfitur': case 'totalcmd': case 'totalcommand':
        await totalfeatureHiraCmd.execute(ctx); break;
      case 'upvote':
        await upvoteHiraCmd.execute(ctx); break;
      case 'violet':
        await violetHiraCmd.execute(ctx); break;
      case 'vote':
        await voteHiraCmd.execute(ctx); break;
      case 'what':
        await whatHiraCmd.execute(ctx); break;
      case 'wheat':
        await wheatHiraCmd.execute(ctx); break;
      case 'when':
        await whenHiraCmd.execute(ctx); break;
      case 'where':
        await whereHiraCmd.execute(ctx); break;
      case 'white':
        await whiteHiraCmd.execute(ctx); break;
      case 'wikimedia':
        await wikimediaHiraCmd.execute(ctx); break;
      case 'yellow':
        await yellowHiraCmd.execute(ctx); break;
      case 'yts': case 'ytsearch':
        await ytsHiraCmd.execute(ctx); break;
      case 'ytvideo':
        await ytvideoHiraCmd.execute(ctx); break;

      default:
        handled = false;
        break;
    }

    if (!handled) {
      if (blockedPluginCommands.has(command)) {
        return ctx.reply('❌ This bulk-SMS command is disabled for safety.');
      }
      const plugin = pluginCommands.get(command);
      if (plugin) {
        const ownerCommands = new Set([
          'addprem', 'addowner', 'removeowner', 'anticall', 'button', 'broadcast', 'bc',
          'forward', 'getsession', 'groupjids', 'install', 'obfus', 'obfuscate', 'restart',
          'setmenuimage', 'setprefix', 'prefix', 'taggroups', 'uninstall', 'removeplugin', 'delete', 'del',
        ]);
        const groupAdminCommands = new Set(['kickall', 'promoteall', 'demoteall', 'clear']);
        if ((plugin.ownerOnly || ownerCommands.has(command)) && !finalIsOwner) {
          return ctx.reply('❌ Ye command sirf Owner use kar sakta hai!');
        }
        if (groupAdminCommands.has(command)) {
          if (!isGroup) return ctx.reply('❌ Ye command sirf group mein use ho sakta hai!');
          if (!ctx.isAdmins) return ctx.reply('❌ Sirf group admins ye command chala sakte hain.');
          if (!ctx.isBotAdmins) return ctx.reply('❌ Bot ko pehle group admin banayein.');
        }
        if (plugin.execute.length >= 3) await plugin.execute(sock, msg, args, ctx);
        else await plugin.execute(ctx);
        handled = true;
      }
    }
    if (!handled) return ctx.reply(`❌ Unknown command. Type ${config.prefix}menu to see available commands.`);

  } catch (err) {
    if (err.message?.includes('Bad MAC') || err.message?.includes('decryption')) {
      logger.error('Session Error: Decryption failed. Please re-scan QR.');
      return;
    }
    if (err.message?.includes('not-acceptable')) return;
    logger.error(`Command error [${command}]:`, err.message);
    await ctx.reply(`❌ *Error!*\n\n${err.message}`);
  }
};

module.exports = {
  handleMessage,
  setOwner,
  addOwnerLID,
  removeSecondOwner,
  setBotName,
  getBotName,
};


