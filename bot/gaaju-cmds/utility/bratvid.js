
'use strict';

module.exports = {
    name: "bratvid",
    aliases: ["bratvideo"],
    description: "Create animated-style brat text",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;
        const text = args.join(" ").trim();

        if (!text) {
            return sock.sendMessage(chatId, {
                text: `Usage: ${prefix}bratvid Hello`
            }, { quoted: msg });
        }

        await sock.sendMessage(chatId, {
            text: `🟩 *BRAT TEXT*\n\n${text.toUpperCase()}`
        }, { quoted: msg });
    }
};
