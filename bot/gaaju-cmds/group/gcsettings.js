'use strict';

module.exports = {
    name: 'gcsettings',
    aliases: ['groupconfig'],
    description: 'Show group settings',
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
        ).length;

        const members = metadata.participants.length;

        const botId = sock.user.id.split(':')[0];

        const bot = metadata.participants.find(p =>
            p.id.split(':')[0] === botId
        );

        const botStatus = bot?.admin ? 'Admin' : 'Member';

        return sock.sendMessage(jid, {
            text:
                `Group Settings\n\n` +
                `Name: ${metadata.subject}\n` +
                `Members: ${members}\n` +
                `Admins: ${admins}\n` +
                `Description: ${metadata.desc || 'Not set'}\n` +
                `Bot status: ${botStatus}\n` +
                `Group ID: ${jid}`
        }, { quoted: msg });
    }
};
