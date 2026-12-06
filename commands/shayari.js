'use strict';

const shayari = [
  'Khamoshiyon mein bhi ek paighaam hota hai,\nHar muskurahat ke peeche koi ehsaas hota hai.',
  'Manzil mile na mile, safar yaad rehta hai,\nSachay rishton ka asar hamesha saath rehta hai.',
  'Dil saaf ho to alfaaz kam bhi kaafi hain,\nMohabbat mein choti si tawajjo bhi khaas hoti hai.',
  'Raat gehri ho to sitaray chamakne lagte hain,\nMushkil waqt mein apne pehchane lagte hain.',
  'Waqt ke saath har zakhm bhar jata hai,\nJo dil se apna ho woh yaad aata hai.',
];

const execute = async (ctx) => {
  const line = shayari[Math.floor(Math.random() * shayari.length)];
  await ctx.reply(`🌙 *Aaj ki Shayari*\n\n${line}\n\n_— ALONE MD BOT_`);
};

module.exports = {
  name: 'shayari',
  aliases: [],
  category: 'fun',
  description: 'Send a Roman Urdu couplet',
  execute,
  shayari,
};
