
'use strict';

module.exports = {
  name: "qr",
  aliases: ["qrcode", "makeqr", "genqr", "createqr"],
  description: "Generate a QR code from any text or URL — .qr <text>",
  category: "utility",

  async execute(sock, m, args, prefix) {
    const jid = m.key.remoteJid;

    try {
      await sock.sendMessage(jid, {
        react: {
          text: "📷",
          key: m.key
        }
      });
    } catch {}

    const quoted =
      m.message?.extendedTextMessage?.contextInfo?.quotedMessage;

    const quotedText =
      quoted?.conversation ||
      quoted?.extendedTextMessage?.text;

    const text = args.join(" ").trim() || quotedText?.trim();

    if (!text) {
      return sock.sendMessage(jid, {
        text:
          `📷 *QR CODE GENERATOR*\n\n` +
          `Usage: ${prefix}qr <text or URL>\n\n` +
          `Example: ${prefix}qr https://wa.me/2348069675806\n` +
          `Example: ${prefix}qr Hello, scan me!\n\n` +
          `Tip: Reply to any message with ${prefix}qr`
      }, { quoted: m });
    }

    try {
      const url =
        "https://api.qrserver.com/v1/create-qr-code/?size=500x500&margin=20&data=" +
        encodeURIComponent(text);

      const response = await fetch(url, {
        signal: AbortSignal.timeout(15000)
      });

      if (!response.ok) {
        throw new Error("QR API HTTP " + response.status);
      }

      const buffer = Buffer.from(await response.arrayBuffer());

      if (!buffer.length) {
        throw new Error("Empty QR image returned");
      }

      const caption =
        `📷 *QR CODE GENERATED*\n\n` +
        `*Data:* ${text.length > 60 ? text.slice(0, 60) + "…" : text}`;

      await sock.sendMessage(jid, {
        image: buffer,
        caption
      }, { quoted: m });

    } catch (error) {
      await sock.sendMessage(jid, {
        text: `❌ *QR GENERATION FAILED*\n\n${error.message}`
      }, { quoted: m });
    }
  }
};
