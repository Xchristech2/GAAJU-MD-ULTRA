'use strict';

module.exports = {
    name: 'tagadmin',
    aliases: ['mentionadmins'],
    description: 'Mention all group admins',
    category: 'group',

    async execute(sock, msg, args, prefix, ctx) {
        const jid = msg.key.remoteJid;

        if (!jid.endsWith('@g.us')) {
            return sock.sendMessage(jid, {
                text: 'This command can only be used in a group.'
            }, { quoted: msg });
        }

        const metadata = await sock.groupMetadata(jid);
        const admins = metadata.participants.filter(p =>
            p.admin === 'admin' || p.admin === 'superadmin'
        );

        if (!admins.length) {
            return sock.sendMessage(jid, {
                text: 'No group admins found.'
            }, { quoted: msg });
        }

        const mentions = admins.map(p => p.id);

        return sock.sendMessage(jid, {
            text: `Group admins:\n${mentions.map(id => `@${id.split('@')[0]}`).join('\n')}`,
            mentions
        }, { quoted: msg });
    }
};
