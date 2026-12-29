
'use strict';

module.exports = {
    name: "clap",
    aliases: ["claptext"],
    description: "Add clapping emojis between words",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;
        const text = args.join(" ").trim();

        if (!text) {
            return sock.sendMessage(chatId, {
                text: `Usage: ${prefix}clap hello world`
            }, { quoted: msg });
        }

        const result = text.split(/\s+/).join(" 👏 ");

        await sock.sendMessage(chatId, {
            text: result
        }, { quoted: msg });
    }
};
