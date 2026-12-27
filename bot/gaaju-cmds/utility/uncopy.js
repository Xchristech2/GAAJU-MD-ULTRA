
'use strict';

module.exports = {
    name: 'uncopy',
    aliases: ['stopcopy', 'cancelcopy'],
    description: 'Clear profile copy preview',
    category: 'utility',

    async execute(sock, msg, args, prefix, ctx) {
        const chatId = msg.key.remoteJid;

        await sock.sendMessage(chatId, {
            text: 'Profile preview cancelled.'
        }, { quoted: msg });
    }
};
