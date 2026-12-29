
'use strict';

module.exports = {
    name: "gcd",
    aliases: ["hcf"],
    description: "Calculate greatest common divisor",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;

        if (args.length < 2) {
            return sock.sendMessage(chatId, {
                text: `Usage: ${prefix}gcd 24 36`
            }, { quoted: msg });
        }

        let a = Number(args[0]);
        let b = Number(args[1]);

        if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) {
            return sock.sendMessage(chatId, {
                text: "Please provide valid integers."
            }, { quoted: msg });
        }

        a = Math.abs(a);
        b = Math.abs(b);

        while (b !== 0) {
            [a, b] = [b, a % b];
        }

        await sock.sendMessage(chatId, {
            text: `🧮 *GCD RESULT*\n\nGCD = ${a}`
        }, { quoted: msg });
    }
};
