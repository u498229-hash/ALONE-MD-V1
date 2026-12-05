'use strict';

const axios = require('axios');
const { toBold, toItalic, toMono, toSmallCaps } = require('../../utils/fonts');

async function githubstalk(username) {
  const { data } = await axios.get(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    timeout: 15000,
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'UZAIR-MD-Bot' },
  });
  return {
    username: data.login, nickname: data.name || data.login, bio: data.bio || '—', id: data.id,
    nodeId: data.node_id, profile_pic: data.avatar_url, url: data.html_url,
    type: data.type, admin: data.site_admin, company: data.company || '—', blog: data.blog || '—',
    location: data.location || '—', email: data.email || '—', public_repo: data.public_repos,
    public_gists: data.public_gists, followers: data.followers, following: data.following,
    created_at: data.created_at, updated_at: data.updated_at,
  };
}

async function styletext(text) {
  const input = String(text);
  return [
    { name: 'Bold', result: toBold(input) },
    { name: 'Italic', result: toItalic(input) },
    { name: 'Monospace', result: toMono(input) },
    { name: 'Small caps', result: toSmallCaps(input) },
  ];
}

async function wikimedia(query) {
  const { data } = await axios.get('https://commons.wikimedia.org/w/api.php', {
    timeout: 20000,
    params: {
      action: 'query', generator: 'search', gsrsearch: query, gsrnamespace: 6, gsrwhat: 'text',
      gsrlimit: 12, prop: 'imageinfo', iiprop: 'url', format: 'json',
    },
    headers: { 'User-Agent': 'UZAIR-MD-Bot/1.0 (image search)' },
  });
  return Object.values(data.query?.pages || {}).filter(page => page.imageinfo?.[0]?.thumburl || page.imageinfo?.[0]?.url)
    .map(page => ({ title: page.title.replace(/^File:/, ''), source: 'Wikimedia Commons', image: page.imageinfo[0].thumburl || page.imageinfo[0].url }));
}

async function ringtone(query) {
  const { data } = await axios.get('https://api.deezer.com/search', { params: { q: query }, timeout: 15000 });
  return (data.data || []).filter(track => track.preview).map(track => ({ title: track.title, audio: track.preview }));
}

module.exports = { githubstalk, styletext, wikimedia, ringtone };
