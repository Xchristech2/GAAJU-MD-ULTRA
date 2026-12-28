'use strict';
module.exports = {
  name: "base64", aliases: [], description: "Encode/decode base64", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const sub = (args[0] || '').toLowerCase();
    const text = args.slice(1).join(' ');
    if (!sub || !text) return sock.sendMessage(jid, { text: "❌ Usage: .base64 encode|decode text" }, { quoted: msg });
    let out;
    try {
      out = sub === 'encode' ? Buffer.from(text).toString('base64') : Buffer.from(text, 'base64').toString('utf8');
    } catch (e) { return sock.sendMessage(jid, { text: `❌ ${e.message}` }, { quoted: msg }); }
    await sock.sendMessage(jid, { text: `🔐 ${out}` }, { quoted: msg });
  }
};
