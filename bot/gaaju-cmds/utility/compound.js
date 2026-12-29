
'use strict';

module.exports = {
    name: "compound",
    aliases: ["compoundinterest"],
    description: "Calculate compound interest",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;

        if (args.length < 3) {
            return sock.sendMessage(chatId, {
                text: `Usage: ${prefix}compound principal rate years\nExample: ${prefix}compound 1000 5 2`
            }, { quoted: msg });
        }

        const [principal, rate, years] = args.map(Number);

        if (![principal, rate, years].every(Number.isFinite) ||
            principal < 0 || years < 0) {
            return sock.sendMessage(chatId, {
                text: "Please provide valid positive values."
            }, { quoted: msg });
        }

        const amount = principal * Math.pow(1 + rate / 100, years);
        const interest = amount - principal;

        await sock.sendMessage(chatId, {
            text:
                `📊 *COMPOUND INTEREST*\n\n` +
                `Principal: ${principal}\n` +
                `Rate: ${rate}%\n` +
                `Years: ${years}\n` +
                `Final Amount: ${amount.toFixed(2)}\n` +
                `Interest: ${interest.toFixed(2)}`
        }, { quoted: msg });
    }
};
