'use strict';
module.exports = {
  name: "split", aliases: [], description: "Split text by a separator", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const sep = args[0] || ',';
    const text = args.slice(1).join(' ');
    if (!text) return sock.sendMessage(jid, { text: "❌ Usage: .split , text1,text2" }, { quoted: msg });
    const parts = text.split(sep).map((s, i) => `${i + 1}. ${s.trim()}`).join('\n');
    await sock.sendMessage(jid, { text: parts }, { quoted: msg });
  }
};
