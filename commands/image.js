'use strict';

const axios = require('axios');

const API_URL = 'https://commons.wikimedia.org/w/api.php';
const USER_AGENT = 'ALONEMD/1.0 (https://github.com/u498229-hash/ALONE-MD-V1; maintainer: UZAIR)';
const MAX_RESULTS = 3;
const MAX_QUERY_LENGTH = 120;
const ALLOWED_IMAGE_HOSTS = new Set(['thumb.wikimedia.org', 'upload.wikimedia.org']);
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function cleanText(value, maxLength = 140) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function safeUrl(value, allowedHosts) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !allowedHosts.has(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function getPages(data) {
  const pages = data?.query?.pages;
  if (Array.isArray(pages)) return pages;
  if (pages && typeof pages === 'object') return Object.values(pages);
  return [];
}

function formatCaption(page, info, index, total) {
  const metadata = info.extmetadata || {};
  const artist = cleanText(metadata.Artist?.value || metadata.Credit?.value, 120) || 'See source page';
  const license = cleanText(metadata.LicenseShortName?.value, 80) || 'See source page';
  const title = cleanText(page.title?.replace(/^File:/, ''), 150) || 'Wikimedia Commons image';
  const source = safeUrl(info.descriptionurl, new Set(['commons.wikimedia.org']));
  return [
    `🖼️ ${index + 1}/${total}: ${title}`,
    `Author: ${artist}`,
    `License: ${license}`,
    source ? `Source: ${source}` : 'Source: Wikimedia Commons',
  ].join('\n');
}

async function image(ctx) {
  const query = Array.isArray(ctx.args) ? ctx.args.join(' ').trim().slice(0, MAX_QUERY_LENGTH) : '';
  if (!query) {
    return ctx.reply('Usage: .image <search words>\nExample: .image red panda\nSearches free-media results on Wikimedia Commons.');
  }

  let pages;
  try {
    const response = await axios.get(API_URL, {
      params: {
        action: 'query',
        format: 'json',
        formatversion: 2,
        generator: 'search',
        gsrsearch: `filetype:bitmap ${query}`,
        gsrnamespace: 6,
        gsrlimit: 8,
        maxlag: 5,
        prop: 'imageinfo',
        iiprop: 'url|mime|extmetadata',
        iiextmetadatafilter: 'Artist|Credit|LicenseShortName',
        iiurlwidth: 800,
      },
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'application/json',
        'Accept-Encoding': 'gzip',
      },
      timeout: 12000,
      maxRedirects: 0,
      maxContentLength: 2 * 1024 * 1024,
    });
    pages = getPages(response.data);
  } catch {
    return ctx.reply('❌ Image search is temporarily unavailable. Please try again later.');
  }

  const results = pages.map((page) => {
    const info = page.imageinfo?.[0];
    const thumbnail = safeUrl(info?.thumburl, ALLOWED_IMAGE_HOSTS);
    if (!thumbnail || !info) return null;
    const thumbMime = String(info.thumbmime || info.mime || '').toLowerCase();
    if (thumbMime && !ALLOWED_IMAGE_MIMES.has(thumbMime)) return null;
    const sourceUrl = safeUrl(info.descriptionurl, new Set(['commons.wikimedia.org']));
    if (!sourceUrl) return null;
    return { page, info, thumbnail };
  }).filter(Boolean).slice(0, MAX_RESULTS);

  if (!results.length) return ctx.reply(`❌ No suitable images found for: ${query}`);

  let sent = 0;
  for (let index = 0; index < results.length; index += 1) {
    const { page, info, thumbnail } = results[index];
    try {
      const media = await axios.get(thumbnail, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'image/jpeg,image/png,image/webp',
        },
        timeout: 15000,
        maxRedirects: 0,
        maxContentLength: 5 * 1024 * 1024,
      });
      const mime = String(media.headers?.['content-type'] || info.thumbmime || '').split(';')[0].toLowerCase();
      if (!ALLOWED_IMAGE_MIMES.has(mime)) continue;
      const buffer = Buffer.from(media.data);
      if (!buffer.length || buffer.length > 5 * 1024 * 1024) continue;

      await ctx.sock.sendMessage(ctx.from, {
        image: buffer,
        mimetype: mime,
        caption: formatCaption(page, info, index, results.length),
      }, { quoted: ctx.msg });
      sent += 1;
    } catch {
      // Continue to the next image if one thumbnail or WhatsApp upload fails.
    }
  }

  if (!sent) return ctx.reply('❌ I found images, but could not send them right now. Please try again later.');
  return undefined;
}

module.exports = {
  name: 'image',
  aliases: ['img'],
  category: 'search',
  description: 'Search Wikimedia Commons for images and send credited results.',
  usage: '.image <search words>',
  execute: image,
  image,
};
