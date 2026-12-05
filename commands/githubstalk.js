'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'githubstalk',
  aliases: [],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup } = buildHiraContext(ctx);
    try {
{
if (!q) return reply(`Example ${prefix+command} octocat`)
await XeonStickWait()
const githubstalk = require('./lib/scraper')
const aj = await githubstalk.githubstalk(q.trim())
await XeonBotInc.sendMessage(m.chat, { image: { url : aj.profile_pic }, caption: 
`*GitHub Profile*

Username : ${aj.username}
Nickname : ${aj.nickname}
Bio : ${aj.bio}
Id : ${aj.id}
Nodeid : ${aj.nodeId}
Url Profile : ${aj.profile_pic}
Url Github : ${aj.url}
Type : ${aj.type}
Admin : ${aj.admin}
Company : ${aj.company}
Blog : ${aj.blog}
Location : ${aj.location}
Email : ${aj.email}
Public Repo : ${aj.public_repo}
Public Gists : ${aj.public_gists}
Followers : ${aj.followers}
Following : ${aj.following}
Created At : ${aj.created_at}
Updated At : ${aj.updated_at}` }, { quoted: m } )
}
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
