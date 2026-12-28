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
  name: "aiodl",
  aliases: ["allinonedl"],
  description: "All-in-one downloader",
  category: "download",
  async execute(sock, msg, args, prefix) {
    const jid = msg.key.remoteJid;
    const url = args[0];
    if (!url) return sock.sendMessage(jid, { text: `📥 Usage: ${prefix}aiodl <url>` }, { quoted: msg });
    try {
      const d = await dlFetchJson(`${NEXRAY}/downloader/aiodl?url=${encodeURIComponent(url)}`);
      const r = d.result || {};
      const media = r.video || r.video_url || r.image || r.audio || r.download_url;
      if (!media) throw new Error("No media URL returned");
      const isVideo = /\.mp4|video/i.test(media);
      const isAudio = /\.mp3|audio/i.test(media);
      const caption = `📥 *AIO Downloader*\n📝 ${r.title || 'Media'}`;
      if (isVideo) await sock.sendMessage(jid, { video: { url: media }, caption }, { quoted: msg });
      else if (isAudio) await sock.sendMessage(jid, { audio: { url: media }, mimetype: 'audio/mpeg', caption }, { quoted: msg });
      else await sock.sendMessage(jid, { image: { url: media }, caption }, { quoted: msg });
    } catch (e) {
      await sock.sendMessage(jid, { text: `📥 *AIODL*\n❌ ${e.message}` }, { quoted: msg });
    }
  }
};
