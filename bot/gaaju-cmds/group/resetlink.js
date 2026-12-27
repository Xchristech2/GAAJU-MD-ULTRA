'use strict';

module.exports = {
    name: 'resetlink',
    aliases: [],
    description: 'Reset the group invite link',
    category: 'group',

    async execute(sock, msg, args, prefix, ctx) {
        const jid = msg.key.remoteJid;

        if (!jid.endsWith('@g.us')) {
            return sock.sendMessage(jid, {
                text: 'This command can only be used in a group.'
            }, { quoted: msg });
        }

        const metadata = await sock.groupMetadata(jid);
        const sender = msg.key.participant || msg.key.remoteJid;

        const isAdmin = metadata.participants.some(p =>
            p.id === sender && (p.admin === 'admin' || p.admin === 'superadmin')
        );

        const botId = sock.user.id.split(':')[0];

        const botAdmin = metadata.participants.some(p =>
            p.id.split(':')[0] === botId &&
            (p.admin === 'admin' || p.admin === 'superadmin')
        );

        if (!isAdmin) {
            return sock.sendMessage(jid, {
                text: 'Only group admins can reset the invite link.'
            }, { quoted: msg });
        }

        if (!botAdmin) {
            return sock.sendMessage(jid, {
                text: 'I need to be a group admin to reset the link.'
            }, { quoted: msg });
        }

        await sock.groupRevokeInvite(jid);

        const newLink = await sock.groupInviteCode(jid);

        return sock.sendMessage(jid, {
            text: `Group invite link has been reset.\n\nhttps://chat.whatsapp.com/${newLink}`
        }, { quoted: msg });
    }
};
