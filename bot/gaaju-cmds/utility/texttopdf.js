'use strict';
module.exports = {
  name: "texttopdf", aliases: [], description: "Show text as a PDF-styled message (no file)", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const text = args.join(' ');
    if (!text) return sock.sendMessage(jid, { text: "❌ Usage: .texttopdf text" }, { quoted: msg });
    await sock.sendMessage(jid, { text: `📄 *PDF Preview*\n\n${text}` }, { quoted: msg });
  }
};
