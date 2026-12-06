'use strict';

const { spawn } = require('node:child_process');
const ffmpegPath = require('ffmpeg-static');

const MAX_INPUT_BYTES = 50 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 20 * 1024 * 1024;

function toPTT(input) {
  if (!ffmpegPath) return Promise.reject(new Error('FFmpeg is unavailable on this platform.'));
  if (!Buffer.isBuffer(input) || input.length === 0) {
    return Promise.reject(new TypeError('Audio/video input must be a non-empty Buffer.'));
  }
  if (input.length > MAX_INPUT_BYTES) {
    return Promise.reject(new RangeError('Media file is too large to convert.'));
  }

  return new Promise((resolve, reject) => {
    const args = [
      '-hide_banner', '-loglevel', 'error',
      '-i', 'pipe:0', '-vn',
      '-c:a', 'libopus', '-b:a', '128k', '-vbr', 'on',
      '-compression_level', '10', '-ac', '1', '-ar', '48000',
      '-application', 'voip', '-f', 'ogg', 'pipe:1',
    ];
    const child = spawn(ffmpegPath, args, { stdio: ['pipe', 'pipe', 'pipe'] });
    const output = [];
    const errors = [];
    let outputBytes = 0;
    let settled = false;

    const fail = (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    };

    child.stdout.on('data', (chunk) => {
      outputBytes += chunk.length;
      if (outputBytes > MAX_OUTPUT_BYTES) {
        child.kill('SIGKILL');
        fail(new RangeError('Converted audio is too large.'));
        return;
      }
      output.push(chunk);
    });
    child.stderr.on('data', (chunk) => {
      if (errors.reduce((size, item) => size + item.length, 0) < 4096) errors.push(chunk);
    });
    child.stdin.on('error', () => {});
    child.on('error', fail);
    child.on('close', (code) => {
      if (settled) return;
      if (code !== 0) {
        const detail = Buffer.concat(errors).toString('utf8').trim().slice(0, 300);
        fail(new Error(detail || `FFmpeg conversion failed with exit code ${code}.`));
        return;
      }
      const result = Buffer.concat(output);
      if (!result.length) {
        fail(new Error('FFmpeg returned an empty audio file.'));
        return;
      }
      settled = true;
      resolve(result);
    });
    child.stdin.end(input);
  });
}

module.exports = { toPTT };
