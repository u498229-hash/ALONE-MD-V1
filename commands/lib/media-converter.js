'use strict';

const { spawn } = require('node:child_process');
const ffmpegPath = require('ffmpeg-static');

const MAX_INPUT_BYTES = 50 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 20 * 1024 * 1024;

function transcode(input, codecArgs, outputFormat) {
  if (!ffmpegPath) return Promise.reject(new Error('FFmpeg is unavailable on this platform.'));
  if (!Buffer.isBuffer(input) || input.length === 0) {
    return Promise.reject(new TypeError('Media input must be a non-empty Buffer.'));
  }
  if (input.length > MAX_INPUT_BYTES) {
    return Promise.reject(new RangeError('Media file is too large to convert.'));
  }

  return new Promise((resolve, reject) => {
    const args = [
      '-hide_banner', '-loglevel', 'error',
      '-i', 'pipe:0',
      ...codecArgs,
      '-f', outputFormat, 'pipe:1',
    ];
    const child = spawn(ffmpegPath, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    const chunks = [];
    let stderr = '';
    let size = 0;
    let settled = false;

    const fail = (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    };

    child.stdout.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        fail(new RangeError('Converted media is too large.'));
        return;
      }
      chunks.push(chunk);
    });
    child.stderr.on('data', (chunk) => {
      if (stderr.length < 4096) stderr += chunk.toString('utf8').slice(0, 4096 - stderr.length);
    });
    child.stdin.on('error', () => {});
    child.on('error', fail);
    child.on('close', (code) => {
      if (settled) return;
      if (code !== 0) {
        fail(new Error(stderr.trim().slice(0, 300) || `FFmpeg conversion failed with exit code ${code}.`));
        return;
      }
      const output = Buffer.concat(chunks);
      if (!output.length) {
        fail(new Error('FFmpeg returned an empty media file.'));
        return;
      }
      settled = true;
      resolve(output);
    });
    child.stdin.end(input);
  });
}

function toAudio(input) {
  return transcode(input, ['-t', '600', '-vn', '-c:a', 'libmp3lame', '-q:a', '4'], 'mp3');
}

function toGifVideo(input) {
  return transcode(input, [
    '-t', '12', '-an',
    '-vf', 'fps=15,scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=lanczos',
    '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p',
    '-movflags', 'frag_keyframe+empty_moov+default_base_moof',
  ], 'mp4');
}

function setVolume(input, level, isVideo) {
  const factor = Number(level);
  if (!Number.isFinite(factor) || factor < 0 || factor > 10) {
    return Promise.reject(new RangeError('Volume must be a number from 0 to 10.'));
  }
  if (isVideo) {
    return transcode(input, [
      '-t', '180', '-filter:a', `volume=${factor}`,
      '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '128k',
      '-movflags', 'frag_keyframe+empty_moov+default_base_moof',
    ], 'mp4');
  }
  return transcode(input, ['-t', '600', '-vn', '-af', `volume=${factor}`, '-c:a', 'libmp3lame', '-q:a', '4'], 'mp3');
}

module.exports = { toAudio, toGifVideo, setVolume };
