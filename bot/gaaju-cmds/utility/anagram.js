'use strict';
module.exports = {
  name: "anagram", aliases: [], description: "Check if two words are anagrams", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const [a, b] = args;
    if (!a || !b) return sock.sendMessage(jid, { text: "❌ Usage: .anagram word1 word2" }, { quoted: msg });
    const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '').split('').sort().join('');
    const ok = norm(a) === norm(b);
    await sock.sendMessage(jid, { text: ok ? `✅ "${a}" and "${b}" are anagrams.` : `❌ Not anagrams.` }, { quoted: msg });
  }
};
