'use strict';
module.exports = {
  name: "readqr", aliases: ["qrread"], description: "Decode QR data (text only)", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const text = args.join(' ');
    if (!text) return sock.sendMessage(jid, { text: "❌ Usage: .readqr <text>" }, { quoted: msg });
    await sock.sendMessage(jid, { text: `📷 Content: ${text}` }, { quoted: msg });
  }
};
