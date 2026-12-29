
'use strict';

module.exports = {
    name: "extractemails",
    aliases: ["getemails"],
    description: "Extract email addresses from text",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;
        const text = args.join(" ");

        const emails = text.match(
            /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
        ) || [];

        await sock.sendMessage(chatId, {
            text: emails.length
                ? `📧 *FOUND EMAILS*\n\n${[...new Set(emails)].join("\n")}`
                : "No email addresses found."
        }, { quoted: msg });
    }
};
