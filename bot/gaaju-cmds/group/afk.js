'use strict';

const afkUsers = new Map();

module.exports = {
    name: 'afk',
    aliases: ['away'],
    description: 'Set your AFK status',
    category: 'group',

    async execute(sock, msg, args, prefix, ctx) {
        const jid = msg.key.remoteJid;
        const sender = msg.key.participant || msg.key.remoteJid;
        const reason = args.join(' ').trim() || 'No reason provided';

        afkUsers.set(sender, {
            reason,
            time: Date.now()
        });

        return sock.sendMessage(jid, {
            text: `AFK status enabled.\nReason: ${reason}`
        }, { quoted: msg });
    }
};
