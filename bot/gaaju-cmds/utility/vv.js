
'use strict';

const {
  BOT_NAME
} = require("../../config");

const {
  resolvePhone
} = require("../../lib/groupUtils");

module.exports = {
  name: "vv",
  aliases: ["viewonce", "vo"],
  description: "Reveal a view-once photo/video/audio",
  category: "utility",

  async execute(sock, msg, args, prefix, extra) {
    const jid = msg.key.remoteJid;

    try {
      await sock.sendMessage(jid, {
        react: {
          text: "👁️",
          key: msg.key
        }
      });
    } catch {}

    const contextInfo =
      msg.message?.extendedTextMessage?.contextInfo;

    const quotedMessage = contextInfo?.quotedMessage;
    const stanzaId = contextInfo?.stanzaId;

    if (!stanzaId || !quotedMessage) {
      return sock.sendMessage(jid, {
        text: `Reply to a view-once message and use ${prefix}vv`
      }, {
        quoted: msg
      });
    }

    function getViewOnce(message) {
      if (!message) return null;

      const containers = [
        message.viewOnceMessageV2?.message,
        message.viewOnceMessageV2Extension?.message,
        message.viewOnceMessage?.message,
        message.ephemeralMessage?.message?.viewOnceMessageV2?.message,
        message.ephemeralMessage?.message?.viewOnceMessageV2Extension?.message,
        message.ephemeralMessage?.message?.viewOnceMessage?.message
      ];

      for (const container of containers) {
        if (!container) continue;

        if (container.imageMessage) {
          return {
            type: "image",
            media: container.imageMessage
          };
        }

        if (container.videoMessage) {
          return {
            type: "video",
            media: container.videoMessage
          };
        }

        if (container.audioMessage) {
          return {
            type: "audio",
            media: container.audioMessage
          };
        }
      }

      if (message.imageMessage?.viewOnce) {
        return {
          type: "image",
          media: message.imageMessage
        };
      }

      if (message.videoMessage?.viewOnce) {
        return {
          type: "video",
          media: message.videoMessage
        };
      }

      if (message.audioMessage?.viewOnce) {
        return {
          type: "audio",
          media: message.audioMessage
        };
      }

      return null;
    }

    const cache = globalThis.viewOnceCache_ref;

    const cached =
      cache?.get(`${jid}|${stanzaId}`) ||
      cache?.get(stanzaId);

    const originalMessage =
      cached?.message ||
      cached ||
      quotedMessage;

    const viewOnce = getViewOnce(originalMessage);

    if (!viewOnce) {
      return sock.sendMessage(jid, {
        text: "This is not a view-once message."
      }, {
        quoted: msg
      });
    }

    try {
      const {
        downloadMediaMessage
      } = require("wolfsocket");

      const mediaMessage = {
        key: {
          remoteJid: jid,
          id: stanzaId,
          participant: contextInfo.participant || undefined,
          fromMe: false
        },
        message: originalMessage
      };

      const buffer = await downloadMediaMessage(
        mediaMessage,
        "buffer",
        {}
      );

      if (!buffer || buffer.length === 0) {
        throw new Error("Unable to download media.");
      }

      const caption = "View once reviewed\nPowered By GAAJU-MD ULTRA";

      if (viewOnce.type === "image") {
        await sock.sendMessage(jid, {
          image: buffer,
          caption
        });
      } else if (viewOnce.type === "video") {
        await sock.sendMessage(jid, {
          video: buffer,
          caption
        });
      } else if (viewOnce.type === "audio") {
        await sock.sendMessage(jid, {
          audio: buffer,
          mimetype: viewOnce.media.mimetype || "audio/ogg; codecs=opus",
          ptt: viewOnce.media.ptt || false
        });

        await sock.sendMessage(jid, {
          text: caption
        });
      }

    } catch (error) {
      await sock.sendMessage(jid, {
        text: `View once failed: ${error.message}`
      }, {
        quoted: msg
      });
    }
  }
};
