'use strict';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const NEXRAY = 'https://api.nexray.eu.cc';
async function dlFetchJson(url, { timeout = 45000 } = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(timeout) });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { throw new Error(`invalid JSON (HTTP ${res.status})`); }
  if (!res.ok || data?.status === false) throw new Error(data?.error || data?.message || `HTTP ${res.status}`);
  return data;
}
module.exports = {
  name: "shazam",
  aliases: ["shazamdl"],
  description: "Search song by name",
  category: "download",
  async execute(sock, msg, args, prefix) {
    const jid = msg.key.remoteJid;
    const query = args.join(' ').trim();
    if (!query) return sock.sendMessage(jid, { text: `🎵 Usage: ${prefix}shazam <song name>` }, { quoted: msg });
    try {
      const d = await dlFetchJson(`${NEXRAY}/search/shazam?q=${encodeURIComponent(query)}`);
      const r = d.result || {};
      const title = r.title || r.name || 'Unknown';
      const artist = r.artist || r.artists || 'Unknown';
      const audio = r.audio || r.preview || r.url;
      const text = `🎵 *Shazam Search*\n\n📝 Title: ${title}\n🎤 Artist: ${artist}${r.link ? `\n🔗 ${r.link}` : ''}`;
      if (audio) {
        await sock.sendMessage(jid, { audio: { url: audio }, mimetype: 'audio/mpeg', caption: text }, { quoted: msg });
      } else {
        await sock.sendMessage(jid, { text }, { quoted: msg });
      }
    } catch (e) {
      await sock.sendMessage(jid, { text: `🎵 *SHAZAM*\n❌ ${e.message}` }, { quoted: msg });
    }
  }
};
