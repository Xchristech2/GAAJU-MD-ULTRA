
'use strict';

module.exports = {
    name: "extracttags",
    aliases: ["gettags"],
    description: "Extract hashtags from text",
    category: "utility",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;
        const text = args.join(" ");

        const tags = text.match(/#[a-zA-Z0-9_]+/g) || [];

        await sock.sendMessage(chatId, {
            text: tags.length
                ? `#️⃣ *FOUND TAGS*\n\n${[...new Set(tags)].join("\n")}`
                : "No hashtags found."
        }, { quoted: msg });
    }
};
