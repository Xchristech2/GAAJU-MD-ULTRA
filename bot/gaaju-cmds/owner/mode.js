'use strict';

const { setConfig } = require("../../lib/database");
const { getBotName } = require("../../lib/botname");
const {
    isButtonModeEnabled,
    setButtonMode
} = require("../../lib/buttonMode");
const {
    isChannelModeEnabled,
    setChannelMode,
    getChannelInfo
} = require("../../lib/channelMode");

const MODES = {
    public: {
        label: "PUBLIC",
        icon: "🌍",
        desc: "Responds to everyone in all chats"
    },
    groups: {
        label: "GROUPS",
        icon: "👥",
        desc: "Responds only in group chats"
    },
    dms: {
        label: "DMS",
        icon: "💬",
        desc: "Responds only in private messages"
    },
    silent: {
        label: "SILENT",
        icon: "🔇",
        desc: "Responds only to the owner"
    },
    buttons: {
        label: "BUTTONS",
        icon: "🔘",
        desc: "Interactive button responses"
    },
    channel: {
        label: "CHANNEL",
        icon: "📡",
        desc: "Replies as forwarded channel messages"
    },
    default: {
        label: "DEFAULT",
        icon: "📝",
        desc: "Normal text responses"
    }
};

function getCurrentMode() {
    return process.env.BOT_MODE || "public";
}

module.exports = {
    name: "mode",
    aliases: ["botmode", "setmode"],
    description: "Change bot operating mode",
    category: "owner",
    ownerOnly: true,

    async execute(sock, msg, args, prefix, ctx) {
        const jid = msg.key.remoteJid;

        try {
            await sock.sendMessage(jid, {
                react: {
                    text: "⚙️",
                    key: msg.key
                }
            });
        } catch {}

        const botName = getBotName();

        if (!ctx.isOwner() && !ctx.isSudo()) {
            return sock.sendMessage(jid, {
                text: "❌ Owner only command."
            }, {
                quoted: msg
            });
        }

        const mode = (args[0] || "").toLowerCase().trim();

        if (!mode) {
            const currentMode = getCurrentMode();
            const current = MODES[currentMode] || {
                icon: "❓",
                label: currentMode.toUpperCase()
            };

            const buttons = isButtonModeEnabled();
            const channel = isChannelModeEnabled();

            const overlays = [
                buttons ? "Buttons" : null,
                channel ? "Channel" : null
            ].filter(Boolean).join(" + ") || "None";

            return sock.sendMessage(jid, {
                text: `*BOT MODE*

Current: ${current.icon} ${current.label}
Overlays: ${overlays}

*Available Commands*
${prefix}mode public
${prefix}mode groups
${prefix}mode dms
${prefix}mode silent
${prefix}mode buttons
${prefix}mode channel
${prefix}mode default

© Powered by ɢᴀᴀᴊᴜ ᴍᴅ ᴜʟᴛʀᴀ`
            }, {
                quoted: msg
            });
        }

        if (!MODES[mode]) {
            return sock.sendMessage(jid, {
                text: `❌ Invalid mode.

Valid modes: public, groups, dms, silent, buttons, channel, default

© Powered by ɢᴀᴀᴊᴜ ᴍᴅ ᴜʟᴛʀᴀ`
            }, {
                quoted: msg
            });
        }

        const selectedMode = MODES[mode];

        if (mode === "buttons") {
            const enabled = !isButtonModeEnabled();
            setButtonMode(enabled);

            return sock.sendMessage(jid, {
                text: `🔘 Buttons: ${enabled ? "Enabled" : "Disabled"}

© Powered by ɢᴀᴀᴊᴜ ᴍᴅ ᴜʟᴛʀᴀ`
            }, {
                quoted: msg
            });
        }

        if (mode === "channel") {
            const enabled = !isChannelModeEnabled();
            setChannelMode(enabled);

            const channelInfo = getChannelInfo();

            return sock.sendMessage(jid, {
                text: `📡 Channel: ${enabled ? "Enabled" : "Disabled"}${enabled ? `\nChannel: ${channelInfo.name}` : ""}

© Powered by ɢᴀᴀᴊᴜ ᴍᴅ ᴜʟᴛʀᴀ`
            }, {
                quoted: msg
            });
        }

        if (mode === "default") {
            setButtonMode(false);
            setChannelMode(false);
            await setConfig("MODE", "public");

            process.env.BOT_MODE = "public";

            if (typeof globalThis.updateBotModeCache === "function") {
                globalThis.updateBotModeCache("public");
            }

            if (global.BOT_MODE !== undefined) {
                global.BOT_MODE = "public";
            }

            return sock.sendMessage(jid, {
                text: `📝 Default mode restored.
Buttons: Off
Channel: Off

© Powered by ɢᴀᴀᴊᴜ ᴍᴅ ᴜʟᴛʀᴀ`
            }, {
                quoted: msg
            });
        }

        await setConfig("MODE", mode);
        process.env.BOT_MODE = mode;

        if (typeof globalThis.updateBotModeCache === "function") {
            globalThis.updateBotModeCache(mode);
        }

        if (global.BOT_MODE !== undefined) {
            global.BOT_MODE = mode;
        }

        return sock.sendMessage(jid, {
            text: `${selectedMode.icon} Mode: ${selectedMode.label}
${selectedMode.desc}

© Powered by ɢᴀᴀᴊᴜ ᴍᴅ ᴜʟᴛʀᴀ`
        }, {
            quoted: msg
        });
    }
};
