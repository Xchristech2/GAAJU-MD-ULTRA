'use strict';
module.exports = {
  name: "genpass", aliases: ["password"], description: "Generate a random password", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const len = Math.min(Math.max(parseInt(args[0]) || 12, 4), 64);
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let pass = '';
    for (let i = 0; i < len; i++) pass += chars[Math.floor(Math.random() * chars.length)];
    await sock.sendMessage(jid, { text: `🔐 Generated password (${len} chars):\n\`${pass}\`` }, { quoted: msg });
  }
};
