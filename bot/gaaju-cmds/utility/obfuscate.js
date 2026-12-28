'use strict';
module.exports = {
  name: "obfuscate", aliases: ["obf"], description: "Obfuscate JavaScript code", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const code = args.join(' ');
    if (!code) return sock.sendMessage(jid, { text: "❌ Usage: .obfuscate <code>" }, { quoted: msg });
    const hex = [...Buffer.from(code)].map(b => '\\x' + b.toString(16).padStart(2, '0')).join('');
    await sock.sendMessage(jid, { text: `🔒 Obfuscated:\n\`eval("${hex}")\`` }, { quoted: msg });
  }
};
