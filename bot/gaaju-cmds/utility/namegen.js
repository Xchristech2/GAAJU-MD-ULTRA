'use strict';
module.exports = {
  name: "namegen", aliases: [], description: "Generate a random name", category: "utility",
  async execute(sock, msg) {
    const jid = msg.key.remoteJid;
    const first = ['Alex','Sam','Jordan','Taylor','Chris','Morgan','Gaaju','Riley','Jamie','Avery'];
    const last = ['Smith','Johnson','Brown','Lee','Walker','Hall','Young','King','Wright','Scott'];
    const name = `${first[Math.floor(Math.random()*first.length)]} ${last[Math.floor(Math.random()*last.length)]}`;
    await sock.sendMessage(jid, { text: `👤 Name: ${name}` }, { quoted: msg });
  }
};
