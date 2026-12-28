'use strict';
module.exports = {
  name: "jsonformat", aliases: ["json"], description: "Format/prettify JSON", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const text = args.join(' ');
    if (!text) return sock.sendMessage(jid, { text: "❌ Usage: .jsonformat {json}" }, { quoted: msg });
    try {
      const obj = JSON.parse(text);
      await sock.sendMessage(jid, { text: '```' + JSON.stringify(obj, null, 2) + '```' }, { quoted: msg });
    } catch (e) {
      await sock.sendMessage(jid, { text: `❌ Invalid JSON: ${e.message}` }, { quoted: msg });
    }
  }
};
