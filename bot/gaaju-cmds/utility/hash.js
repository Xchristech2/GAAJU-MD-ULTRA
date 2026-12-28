'use strict';
const crypto = require('crypto');
module.exports = {
  name: "hash", aliases: [], description: "Hash text with md5/sha1/sha256", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const algo = (args[0] || '').toLowerCase();
    const text = args.slice(1).join(' ');
    if (!['md5','sha1','sha256'].includes(algo) || !text)
      return sock.sendMessage(jid, { text: "❌ Usage: .hash md5|sha1|sha256 text" }, { quoted: msg });
    const out = crypto.createHash(algo).update(text).digest('hex');
    await sock.sendMessage(jid, { text: `🔐 ${algo}: ${out}` }, { quoted: msg });
  }
};
