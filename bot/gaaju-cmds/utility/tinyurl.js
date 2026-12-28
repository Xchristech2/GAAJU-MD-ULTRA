'use strict';
module.exports = {
  name: "tinyurl", aliases: ["shorten"], description: "Show a URL (no shortening API)", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const url = args[0];
    if (!url || !/^https?:\/\//i.test(url)) return sock.sendMessage(jid, { text: "❌ Usage: .tinyurl https://..." }, { quoted: msg });
    await sock.sendMessage(jid, { text: `🔗 URL received:\n${url}` }, { quoted: msg });
  }
};
