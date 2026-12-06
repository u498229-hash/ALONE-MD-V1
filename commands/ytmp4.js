'use strict';

const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const ytdlp = require('youtube-dl-exec');
const ffmpegPath = require('ffmpeg-static');
const { toSmallCaps } = require('../utils/fonts');
const logger = require('../utils/logger');
const { resolveVideo } = require('./song');

const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const MAX_DURATION_SECONDS = 15 * 60;

async function downloadVideo(video) {
  if (!ffmpegPath) throw new Error('ffmpeg_unavailable');
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'alone-md-ytmp4-'));

  try {
    await ytdlp.exec(video.url, {
      format: 'best[ext=mp4]/best',
      recodeVideo: 'mp4',
      mergeOutputFormat: 'mp4',
      output: path.join(tempDir, '%(id)s.%(ext)s'),
      noPlaylist: true,
      noWarnings: true,
      noProgress: true,
      ffmpegLocation: ffmpegPath,
      matchFilter: `duration <= ${MAX_DURATION_SECONDS}`,
    }, { timeout: 240000 });

    const files = await fs.readdir(tempDir);
    const videoFile = files.find((file) => file.toLowerCase().endsWith('.mp4'));
    if (!videoFile) throw new Error('video_output_missing');

    const videoPath = path.join(tempDir, videoFile);
    const stats = await fs.stat(videoPath);
    if (!stats.isFile() || stats.size === 0) throw new Error('video_output_empty');
    if (stats.size > MAX_VIDEO_BYTES) throw new Error('video_output_too_large');

    return await fs.readFile(videoPath);
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

function createYtMp4Command(dependencies = {}) {
  const findVideo = dependencies.resolveVideo || resolveVideo;
  const getVideo = dependencies.downloadVideo || downloadVideo;

  return async function execute(ctx) {
    const { sock, from, msg, args = [], react } = ctx;
    const query = args.join(' ').trim();
    if (!query) return ctx.reply(`❌ *${toSmallCaps('provide a YouTube link or title')}!*`);

    await react('⏳');
    try {
      const video = await findVideo(query);
      if (!video?.url || !video?.title) throw new Error('video_not_found');

      const buffer = await getVideo(video);
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw new Error('video_output_empty');
      if (buffer.length > MAX_VIDEO_BYTES) throw new Error('video_output_too_large');

      await sock.sendMessage(from, {
        video: buffer,
        mimetype: 'video/mp4',
        caption: `🎬 *${video.title}*\n_${toSmallCaps('downloaded by UZAIR MD')}_`,
      }, { quoted: msg });
      await react('✅');
    } catch (error) {
      logger.error('ytmp4 download failed:', error?.code || error?.name || 'unknown_error');
      await react('❌');
      await ctx.reply(`❌ *${toSmallCaps('failed to download video')}!*`);
    }
  };
}

module.exports = {
  execute: createYtMp4Command(),
  createYtMp4Command,
  downloadVideo,
};
