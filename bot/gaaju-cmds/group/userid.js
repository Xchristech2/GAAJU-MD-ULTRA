'use strict';

module.exports = {
    name: 'userid',
    aliases: ['getid'],
    description: 'Get a WhatsApp user ID',
    category: 'group',

    async execute(sock, msg, args, prefix, ctx) {
        const jid = msg.key.remoteJid;
        const mentioned = msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];

        const target = mentioned[0] ||
            msg.message?.extendedTextMessage?.contextInfo?.participant ||
            msg.key.participant ||
            msg.key.remoteJid;

        return sock.sendMessage(jid, {
            text: `User ID:\n${target}`
        }, { quoted: msg });
    }
};
