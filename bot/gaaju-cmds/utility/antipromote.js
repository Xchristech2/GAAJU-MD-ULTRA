'use strict';

const fs = require('fs');
const path = require('path');
const cfg = require("../../config");

const file = path.join(__dirname, '../../data/antipromote.json');

function load() {
    try {
        if (!fs.existsSync(file)) return {};
        return JSON.parse(fs.readFileSync(file, 'utf8')) || {};
    } catch { return {}; }
}

function save(data) {
    try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, JSON.stringify(data, null, 2));
    } catch {}
}

module.exports = {
    name: "antipromote",
    aliases: ["antipromoteon", "antipromoteoff"],
    description: "Enable/disable anti-promote protection",
    category: "group",

    async execute(sock, msg, args, prefix) {
        const chatId = msg.key.remoteJid;

        const isGroup = chatId.endsWith('@g.us') || chatId.endsWith('@lid');
        if (!isGroup) {
            return sock.sendMessage(chatId, {
                text: "❌ This command only works in groups."
            }, { quoted: msg });
        }

        const senderId = msg.key.participant || msg.key.remoteJid;
        const senderNum = senderId.split('@')[0].split(':')[0];
        const ownerNum = (cfg.OWNER_NUMBER || "").replace(/\D/g, '');

        if (ownerNum && senderNum !== ownerNum) {
            return sock.sendMessage(chatId, {
                text: "❌ Only the owner can use this command."
            }, { quoted: msg });
        }

        const data = load();
        const current = !!data[chatId];

        const arg = (args[0] || "").toLowerCase();

        let newState;
        if (arg === "on" || arg === "enable" || arg === "1") newState = true;
        else if (arg === "off" || arg === "disable" || arg === "0") newState = false;
        else newState = !current;

        data[chatId] = newState;
        save(data);

        await sock.sendMessage(chatId, {
            text: `🛡️ *Antipromote* is now *${newState ? "ON" : "OFF"}* for this group.`
        }, { quoted: msg });
    }
};
