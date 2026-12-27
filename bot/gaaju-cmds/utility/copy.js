
'use strict';

const fs = require('fs');
const path = require('path');

module.exports = {
    name: 'copy',
    aliases: ['profilecopy', 'copyuser'],
    description: 'Preview a WhatsApp user profile',
    category: 'utility',

    async execute(sock, msg, args, prefix, ctx) {
        const chatId = msg.key.remoteJid;

        const send = async (text) => {
            return sock.sendMessage(chatId, {
                text
            }, { quoted: msg });
        };

        try {
            const quoted = msg.message?.extendedTextMessage?.contextInfo;

            if (!quoted?.participant) {
                return send('Reply to a user message to preview their profile.');
            }

            const userJid = quoted.participant;

            let profileName = 'Unknown User';
            let profilePicture = null;

            const groupMetadata = chatId.endsWith('@g.us')
                ? await sock.groupMetadata(chatId).catch(() => null)
                : null;

            const participant = groupMetadata?.participants?.find(
                p => p.id === userJid || p.jid === userJid
            );

            profileName =
                participant?.notify ||
                participant?.name ||
                userJid.split('@')[0];

            profilePicture = await sock.profilePictureUrl(
                userJid,
                'image'
            ).catch(() => null);

            const caption = [
                '*PROFILE PREVIEW*',
                '',
                `Name: ${profileName}`,
                `WhatsApp ID: ${userJid}`,
                `Profile picture: ${profilePicture ? 'Available' : 'Private or unavailable'}`,
                '',
                'This is a preview only. Your WhatsApp profile has not been changed.'
            ].join('\n');

            if (profilePicture) {
                return sock.sendMessage(chatId, {
                    image: { url: profilePicture },
                    caption
                }, { quoted: msg });
            }

            return send(caption);

        } catch (error) {
            console.error('Copy command error:', error);
            return send('Unable to retrieve this profile.');
        }
    }
};
