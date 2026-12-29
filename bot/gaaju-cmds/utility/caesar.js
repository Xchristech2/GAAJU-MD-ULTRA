
'use strict';

module.exports = {
    name: "caesar",
    aliases: ["caesarcipher"],
    description: "Encrypt or decrypt text using Caesar cipher",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;

        if (args.length < 2) {
            return sock.sendMessage(chatId, {
                text: `Usage: ${prefix}caesar text shift\nExample: ${prefix}caesar hello 3`
            }, { quoted: msg });
        }

        const shift = Number(args.pop());

        if (!Number.isInteger(shift)) {
            return sock.sendMessage(chatId, {
                text: "Please provide a valid number for the shift."
            }, { quoted: msg });
        }

        const text = args.join(" ");
        const result = text.replace(/[a-z]/gi, char => {
            const base = char === char.toUpperCase() ? 65 : 97;
            return String.fromCharCode(
                ((char.charCodeAt(0) - base + shift % 26 + 26) % 26) + base
            );
        });

        await sock.sendMessage(chatId, {
            text: `🔐 *CAESAR RESULT*\n\n${result}`
        }, { quoted: msg });
    }
};
