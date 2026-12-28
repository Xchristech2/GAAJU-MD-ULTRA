'use strict';
const MAP = { a:'ɐ',b:'q',c:'ɔ',d:'p',e:'ǝ',f:'ɟ',g:'ƃ',h:'ɥ',i:'ᴉ',j:'ɾ',k:'ʞ',l:'l',m:'ɯ',n:'u',o:'o',p:'d',q:'b',r:'ɹ',s:'s',t:'ʇ',u:'n',v:'ʌ',w:'ʍ',x:'x',y:'ʎ',z:'z' };
module.exports = {
  name: "fliptext", aliases: ["flip"], description: "Flip text upside down", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const text = args.join(' ');
    if (!text) return sock.sendMessage(jid, { text: "❌ Usage: .fliptext text" }, { quoted: msg });
    const out = [...text].reverse().map(c => MAP[c.toLowerCase()] || c).join('');
    await sock.sendMessage(jid, { text: out }, { quoted: msg });
  }
};
