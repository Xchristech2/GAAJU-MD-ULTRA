
'use strict';

module.exports = {
    name: "daysuntil",
    aliases: ["daystill"],
    description: "Calculate days until a specified date",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;
        const date = new Date(args.join(" "));

        if (!args.length || isNaN(date.getTime())) {
            return sock.sendMessage(chatId, {
                text: `Usage: ${prefix}daysuntil 2027-01-01`
            }, { quoted: msg });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        date.setHours(0, 0, 0, 0);

        const days = Math.ceil((date - today) / 86400000);

        await sock.sendMessage(chatId, {
            text: days > 0
                ? `📅 ${days} days remaining.`
                : days === 0
                    ? "📅 The date is today!"
                    : `📅 That date passed ${Math.abs(days)} days ago.`
        }, { quoted: msg });
    }
};
