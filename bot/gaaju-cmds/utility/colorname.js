
'use strict';

module.exports = {
    name: "colorname",
    aliases: ["colourname"],
    description: "Identify common color names from HEX values",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;
        const hex = args.join("").replace("#", "").toUpperCase();

        const colors = {
            FF0000: "Red",
            00FF00: "Lime",
            0000FF: "Blue",
            FFFFFF: "White",
            000000: "Black",
            FFFF00: "Yellow",
            FFA500: "Orange",
            800080: "Purple",
            FFC0CB: "Pink",
            808080: "Gray",
            00FFFF: "Cyan"
        };

        if (!/^[0-9A-F]{6}$/.test(hex)) {
            return sock.sendMessage(chatId, {
                text: `Usage: ${prefix}colorname FF0000`
            }, { quoted: msg });
        }

        await sock.sendMessage(chatId, {
            text: `🎨 Color: ${colors[hex] || "Unknown color"}\nHEX: #${hex}`
        }, { quoted: msg });
    }
};
