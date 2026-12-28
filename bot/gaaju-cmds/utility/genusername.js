'use strict';
module.exports = {
  name: "genusername", aliases: ["username"], description: "Generate a random username", category: "utility",
  async execute(sock, msg) {
    const jid = msg.key.remoteJid;
    const adj = ['cool','fast','dark','lucky','silent','wild','brave','sneaky','epic','mega'];
    const noun = ['tiger','wolf','fox','dragon','phoenix','ghost','ninja','hawk','panda','storm'];
    const num = Math.floor(Math.random() * 9999);
    const un = `${adj[Math.floor(Math.random()*adj.length)]}_${noun[Math.floor(Math.random()*noun.length)]}${num}`;
    await sock.sendMessage(jid, { text: `👤 Suggested username: ${un}` }, { quoted: msg });
  }
};
