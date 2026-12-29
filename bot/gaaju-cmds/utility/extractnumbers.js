
'use strict';

module.exports = {
    name: "extractnumbers",
    aliases: ["getnumbers"],
    description: "Extract numbers from text",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;
        const text = args.join(" ");

        const numbers = text.match(/-?\d+(?:\.\d+)?/g) || [];

        await sock.sendMessage(chatId, {
            text: numbers.length
                ? `🔢 *FOUND NUMBERS*\n\n${numbers.join("\n")}`
                : "No numbers found."
        }, { quoted: msg });
    }
};
