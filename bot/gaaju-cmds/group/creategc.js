'use strict';

module.exports = {
    name: 'creategc',
    aliases: ['makegroup'],
    description: 'Create a new WhatsApp group',
    category: 'group',

    async execute(sock, msg, args, prefix, ctx) {
        const jid = msg.key.remoteJid;
        const groupName = args.join(' ').trim();

        if (!groupName) {
            return sock.sendMessage(jid, {
                text: `Usage: ${prefix}creategc Group Name`
            }, { quoted: msg });
        }

        if (groupName.length > 100) {
            return sock.sendMessage(jid, {
                text: 'The group name is too long.'
            }, { quoted: msg });
        }

        try {
            const sender = msg.key.participant || msg.key.remoteJid;

            const result = await sock.groupCreate(groupName, [sender]);

            return sock.sendMessage(jid, {
                text: `Group created successfully.\n\nName: ${groupName}\nGroup ID: ${result.id}`
            }, { quoted: msg });

        } catch (error) {
            console.error('Create group error:', error);

            return sock.sendMessage(jid, {
                text: 'Could not create the group. Please try again.'
            }, { quoted: msg });
        }
    }
};
