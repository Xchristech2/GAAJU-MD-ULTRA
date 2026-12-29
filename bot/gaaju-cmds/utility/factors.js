
'use strict';

module.exports = {
    name: "factors",
    aliases: ["factor"],
    description: "Find factors of a number",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;
        const n = Number(args[0]);

        if (!Number.isSafeInteger(n) || n < 1) {
            return sock.sendMessage(chatId, {
                text: `Usage: ${prefix}factors 24`
            }, { quoted: msg });
        }

        const result = [];

        for (let i = 1; i <= Math.sqrt(n); i++) {
            if (n % i === 0) {
                result.push(i);
                if (i !== n / i) result.push(n / i);
            }
        }

        result.sort((a, b) => a - b);

        await sock.sendMessage(chatId, {
            text: `🔢 *FACTORS OF ${n}*\n\n${result.join(", ")}`
        }, { quoted: msg });
    }
};
