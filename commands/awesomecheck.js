'use strict';
const buildHiraContext = require('../utils/hira/adapter');

module.exports = {
  name: 'awesomecheck',
  aliases: ["greatcheck", "cutecheck", "lesbicheck", "lesbiancheck", "hornycheck", "prettycheck", "lovelycheck", "uglycheck"],
  category: 'hira',
  description: 'Imported from HiraaMD',
  async execute(ctx) {
    const { reply, replygcxeon, XeonBotInc, sock, from, m, sender, isGroup, isOwner,
             args, text, q, body, prefix, command, themeemoji, pickRandom, fetchJson,
             XeonStickWait, XeonStickOwner, XeonStickGroup } = buildHiraContext(ctx);
    try {

if (!m.isGroup) return XeonStickGroup()
const cex = body.slice(0)
const cek1 = ['1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20','21','22','23','24','25','26','27','28','29','30','31','32','33','34','35','36','37','38','39','40','41','42','43','44','45','46','47','48','49','50','51','52','53','54','55','56','57','58','59','60','61','62','63','64','65','66','67','68','69','70','71','72','73','74','75','76','77','78','79','80','81','82','83','84','85','86','87','88','89','90','91','92','93','94','95','96','97','98','99','100']
const cek2 = cek1[Math.floor(Math.random() * cek1.length)]
if (mentionByReply) {
XeonBotInc.sendMessage(from, { text: 'Question : *' + cex + '*\nChecker : ' + `@${mentionByReply.split('@')[0]}` + '\nAnswer : ' + cek2 + '%', mentions: [mentionByReply] }, { quoted: m })
} else if (mentionByTag[0] && isGroup) {
XeonBotInc.sendMessage(from, { text: 'Question : *' + cex + '*\nChecker : ' + `@${mentionByTag[0].split('@')[0]}` + '\nAnswer : ' + cek2 + '%', mentions: [mentionByTag[0]] }, { quoted: m })
} else if (!mentionByReply && !mentionByTag[0]) {
XeonBotInc.sendMessage(from, { text: 'Question : *' + cex + '*\nChecker : ' + `@${sender.split('@')[0]}` + '\nAnswer : ' + cek2 + '%', mentions: [sender] }, { quoted: m })
}
    } catch (e) {
      await ctx.react('❌');
      await ctx.reply('❌ Error: ' + e.message);
    }
  }
};
