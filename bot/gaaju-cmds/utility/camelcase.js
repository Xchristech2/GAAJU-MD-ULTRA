
'use strict';

module.exports = {
    name: "camelcase",
    aliases: ["camel"],
    description: "Convert text to camelCase",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;
        const text = args.join(" ").trim();

        if (!text) {
            return sock.sendMessage(chatId, {
                text: `Usage: ${prefix}camelcase hello world`
            }, { quoted: msg });
        }

        const words = text.toLowerCase().split(/\s+/);
        const result = words[0] + words.slice(1)
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join("");

        await sock.sendMessage(chatId, {
            text: result
        }, { quoted: msg });
    }
};
