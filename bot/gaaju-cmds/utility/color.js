'use strict';
module.exports = {
  name: "color", aliases: ["hexcolor"], description: "Generate a random color", category: "utility",
  async execute(sock, msg) {
    const jid = msg.key.remoteJid;
    const hex = '#' + Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0');
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    await sock.sendMessage(jid, { text: `🎨 Color: ${hex}\nRGB: (${r}, ${g}, ${b})` }, { quoted: msg });
  }
};
