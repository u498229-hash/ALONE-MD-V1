'use strict';

const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const yts = require('yt-search');
const ytdlp = require('youtube-dl-exec');
const ffmpegPath = require('ffmpeg-static');
const { toSmallCaps } = require('../utils/fonts');
const logger = require('../utils/logger');

const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
const MAX_DURATION_SECONDS = 15 * 60;
const DOWNLOAD_TIMEOUT_MS = 180000;

function normalizeYoutubeUrl(value) {
  try {
    const url = new URL(String(value).trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;

    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (!['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'].includes(host)) return null;

    const hasVideoId = host === 'youtu.be'
      ? Boolean(url.pathname.split('/').filter(Boolean)[0])
      : (url.pathname === '/watch' && Boolean(url.searchParams.get('v')))
        || /^\/(shorts|live|embed)\/[^/]+/.test(url.pathname);
    return hasVideoId ? url.toString() : null;
  } catch {
    return null;
  }
}

async function resolveVideo(query) {
  const directUrl = normalizeYoutubeUrl(query);
  if (directUrl) {
    const url = new URL(directUrl);
    const videoId = url.hostname.toLowerCase().endsWith('youtu.be')
      ? url.pathname.split('/').filter(Boolean)[0]
      : url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop();
    return {
      url: directUrl,
      title: videoId ? `YouTube ${videoId}` : 'YouTube media',
      duration: null,
    };
  }

  const result = await yts(query);
  const video = result?.videos?.find((item) => item?.url && item?.title);
  const safeUrl = video && normalizeYoutubeUrl(video.url);
  if (!video || !safeUrl) return null;

  return {
    url: safeUrl,
    title: video.title,
    duration: video.seconds,
  };
}

async function searchSong(query) {
  return resolveVideo(query);
}

async function downloadAudio(video) {
  if (!ffmpegPath) throw new Error('ffmpeg_unavailable');
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'alone-md-song-'));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT_MS);
  timeout.unref?.();

  try {
    const cookiesFile = await resolveYoutubeCookiesPath();
    const options = {
      format: 'bestaudio/best',
      extractAudio: true,
      audioFormat: 'mp3',
      audioQuality: '128K',
      output: path.join(tempDir, '%(id)s.%(ext)s'),
      noPlaylist: true,
      noWarnings: true,
      noProgress: true,
      ffmpegLocation: ffmpegPath,
      matchFilter: `duration <= ${MAX_DURATION_SECONDS}`,
    };
    if (cookiesFile) options.cookies = cookiesFile;

    await ytdlp.exec(video.url, options, { signal: controller.signal });

    const files = await fs.readdir(tempDir);
    const audioFile = files.find((file) => file.toLowerCase().endsWith('.mp3'));
    if (!audioFile) throw new Error('audio_output_missing');

    const audioPath = path.join(tempDir, audioFile);
    const stats = await fs.stat(audioPath);
    if (!stats.isFile() || stats.size === 0) throw new Error('audio_output_empty');
    if (stats.size > MAX_AUDIO_BYTES) throw new Error('audio_output_too_large');

    return await fs.readFile(audioPath);
  } finally {
    clearTimeout(timeout);
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

function safeFileName(title) {
  const cleaned = String(title || 'song')
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
  return `${cleaned || 'song'}.mp3`;
}

function safeErrorSummary(error) {
  const details = [];
  if (error?.name) details.push(`type=${String(error.name).slice(0, 32)}`);
  if (error?.code) details.push(`code=${String(error.code).slice(0, 48)}`);
  if (Number.isInteger(error?.exitCode)) details.push(`exit=${error.exitCode}`);
  if (error?.signal) details.push(`signal=${String(error.signal).slice(0, 16)}`);

  const rawDetail = error?.stderr || error?.message || '';
  const detail = String(rawDetail)
    .replace(/https?:\/\/[^\s"'<>]+/gi, '[URL]')
    .replace(/\b(bearer\s+)[a-z0-9._~+\/=\-]+/gi, '$1[REDACTED]')
    .replace(/(\b(?:api[\s_-]*key|token|password)\s*[:=]\s*)[^\s,;]+/gi, '$1[REDACTED]')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 300);
  if (detail) details.push(detail);

  return details.join(' | ') || 'unknown_error';
}

async function resolveYoutubeCookiesPath(configuredPath = process.env.YOUTUBE_COOKIES_PATH) {
  const cookiesPath = configuredPath || '/etc/secrets/youtube-cookies.txt';
  let contents;

  try {
    contents = await fs.readFile(cookiesPath, 'utf8');
  } catch (error) {
    if (error?.code === 'ENOENT' && !configuredPath) return null;
    if (error?.code === 'ENOENT') throw new Error('youtube_cookies_file_not_found');
    throw new Error('youtube_cookies_file_unreadable');
  }

  const header = contents.split(/\r?\n/, 1)[0].replace(/^\uFEFF/, '').trim();
  if (header !== '# Netscape HTTP Cookie File' && header !== '# HTTP Cookie File') {
    throw new Error('youtube_cookies_invalid_format');
  }

  return cookiesPath;
}

function createSongCommand(dependencies = {}) {
  const findSong = dependencies.searchSong || searchSong;
  const getAudio = dependencies.downloadAudio || downloadAudio;

  return async function execute(ctx) {
    const { sock, from, msg, args = [], react } = ctx;
    const query = args.join(' ').trim();
    if (!query) return ctx.reply(`❌ *${toSmallCaps('provide a song name or YouTube link')}!*`);

    await react('⏳');
    try {
      const video = await findSong(query);
      if (!video?.url || !video?.title) throw new Error('song_not_found');

      const audio = await getAudio(video);
      if (!Buffer.isBuffer(audio) || audio.length === 0) throw new Error('audio_output_empty');
      if (audio.length > MAX_AUDIO_BYTES) throw new Error('audio_output_too_large');

      await sock.sendMessage(from, {
        audio,
        mimetype: 'audio/mpeg',
        ptt: false,
        fileName: safeFileName(video.title),
      }, { quoted: msg });
      await react('✅');
    } catch (error) {
      logger.error('song download failed:', safeErrorSummary(error));
      await react('❌');
      await ctx.reply(`❌ *${toSmallCaps('failed to play song')}!*`);
    }
  };
}

module.exports = {
  execute: createSongCommand(),
  createSongCommand,
  downloadAudio,
  resolveVideo,
  normalizeYoutubeUrl,
  safeErrorSummary,
  resolveYoutubeCookiesPath,
};
