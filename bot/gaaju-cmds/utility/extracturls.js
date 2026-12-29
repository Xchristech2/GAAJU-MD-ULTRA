
'use strict';

module.exports = {
    name: "extracturls",
    aliases: ["geturls"],
    description: "Extract URLs from text",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;
        const text = args.join(" ");

        const urls = text.match(/https?:\/\/[^\s<>"']+/gi) || [];

        await sock.sendMessage(chatId, {
            text: urls.length
                ? `🔗 *FOUND URLS*\n\n${[...new Set(urls)].join("\n")}`
                : "No URLs found."
        }, { quoted: msg });
    }
};
