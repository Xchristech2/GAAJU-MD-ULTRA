
'use strict';

const { getBotName } = require('../../lib/botname');

module.exports = {
    name: 'pair',
    aliases: ['pairing', 'paircode'],
    description: 'Get GAAJU pairing server link',
    category: 'utility',

    async execute(sock, msg, args, prefix, ctx) {
        const chatId = msg.key.remoteJid;
        const botName = getBotName();

        try {
            await sock.sendMessage(chatId, {
                react: {
                    text: '🔗',
                    key: msg.key
                }
            });
        } catch {}

        const text = `
🔗 *WHATSAPP PAIRING*

${botName} Pairing Site

🌐 https://gaaju-pair-web.onrender.com/

*HOW TO PAIR*

1. Open the pairing site.
2. Enter your WhatsApp number.
3. Tap GET CODE.
4. Copy your pairing code.
5. Open WhatsApp.
6. Go to Linked Devices.
7. Select Link a Device.
8. Choose Link with phone number.
9. Enter your pairing code.

⚠️ Enter your number without the + sign.

Powered by Chris Gaaju ⚡
`;

        await sock.sendMessage(
            chatId,
            { text },
            { quoted: msg }
        );
    }
};
