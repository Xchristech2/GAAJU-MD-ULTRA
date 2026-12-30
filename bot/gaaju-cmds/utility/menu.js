
'use strict';

const path = require('path');
const fs = require('fs');
const { getBotName } = require('../../lib/botname');
const cfg = require('../../config');

const CMDS_DIR = path.join(__dirname, '..');

const CUSTOM_MENU_IMAGE = path.join(
    __dirname,
    '../../../assets/menu-image.jpg'
);

let BOT_VERSION = 'v1.2.0';

try {
    const pkg = JSON.parse(
        fs.readFileSync(
            path.join(__dirname, '../../package.json'),
            'utf8'
        )
    );

    if (pkg.version) {
        BOT_VERSION = `v${pkg.version}`;
    }
} catch {}

const CATEGORY_LABELS = {
    ai: 'AI',
    adult: 'ADULT',
    automation: 'AUTOMATION',
    channel: 'CHANNEL',
    download: 'DOWNLOAD',
    education: 'EDUCATION',
    fun: 'FUN',
    games: 'GAMES',
    group: 'GROUP',
    image: 'IMAGE',
    movie: 'MOVIE',
    news: 'NEWS',
    owner: 'OWNER',
    search: 'SEARCH',
    spiritual: 'SPIRITUAL',
    sports: 'SPORTS',
    stalker: 'STALKER',
    utility: 'UTILITY'
};

const CATEGORY_ORDER = [
    'utility',
    'owner',
    'ai',
    'group',
    'automation',
    'channel',
    'download',
    'education',
    'spiritual',
    'fun',
    'sports',
    'news',
    'stalker',
    'image',
    'movie',
    'search',
    'adult',
    'games'
];

const LOADING_DURATION = 400;
const LOADING_STEPS = 2;
const READ_MORE_COUNT = 7;

const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

function addCommandOnce(list, command) {
    if (!list.includes(command)) {
        list.push(command);
    }
}

function getReadMore() {
    return String.fromCharCode(8206).repeat(4000);
}

function addForcedCommands(cat, cmdNames) {
    if (cat === 'owner') {
        [
            'block',
            'unblock',
            'gaaju',
            'anticall',
            'setprofile',
            'addjid',
            'lastseen',
            'anticallmessage',
            'health',
            'groupadd',
            'reshare',
            'about',
            'latestupdates',
            'blockall',
            'online'
        ].forEach(command =>
            addCommandOnce(cmdNames, command)
        );
    }

    if (cat === 'utility') {
        [
            'alive',
            'anagram',
            'average',
            'backup',
            'base64',
            'binary',
            'blur',
            'bmi',
            'botrules',
            'bratvid',
            'caesar',
            'calc',
            'calculator',
            'camelcase',
            'capitalize',
            'checkbotname',
            'choose',
            'clap',
            'code',
            'color',
            'colorinfo',
            'colorname',
            'compound',
            'consonantcount',
            'contains',
            'copy',
            'countlines',
            'countwords',
            'crypto',
            'cryptotop',
            'currency',
            'rates',
            'date',
            'daysuntil',
            'decimal',
            'del',
            'deploy',
            'disappearmessage',
            'echo',
            'edit',
            'ebinary',
            'debinary',
            'ebase',
            'dbase',
            'ehex',
            'dhex',
            'emojify',
            'endswith',
            'extractemails',
            'extractnumbers',
            'extracttags',
            'extracturls',
            'factorial',
            'factors',
            'fakenumber',
            'fakeuser',
            'fibonacci',
            'fliptext',
            'font',
            'allfont',
            'reverse',
            'joke',
            'fact',
            'qfun',
            'gcd',
            'password',
            'coinflip',
            'age',
            'countdown',
            'genpass',
            'genusername',
            'hash',
            'helpers',
            'hex',
            'horoscope',
            'hosting',
            'isprime',
            'jsonformat',
            'length',
            'listall',
            'listblocked',
            'lowercase',
            'menu',
            'menuimage',
            'mygroups',
            'namegen',
            'notes',
            'addnote',
            'getnote',
            'getnotes',
            'updatenote',
            'delnote',
            'delallnotes',
            'npm',
            'numfact',
            'obfuscate',
            'octal',
            'pair',
            'panel',
            'percentage',
            'ping',
            'pp',
            'qr',
            'quote',
            'randomcolor',
            'randomletter',
            'randomnumber',
            'randomword',
            'readqr',
            'readreceipt',
            'receivecode',
            'remind',
            'remove',
            'removeemoji',
            'removeextra',
            'repeatword',
            'replace',
            'roman',
            'rotate',
            'save',
            'say',
            'setbotname',
            'setprefix',
            'shuffle',
            'sort',
            'split',
            'startswith',
            'sticker',
            'support',
            'swapcase',
            'tagcountry',
            'take',
            'telegramsticker',
            'texttopdf',
            'tinyurl',
            'titlecase',
            'toimg',
            'base64encode',
            'base64decode',
            'charcount',
            'uppercase',
            'tostatus',
            'tovv',
            'translate',
            'trim',
            'unblur',
            'uncopy',
            'unit',
            'uptime',
            'userid',
            'repeat',
            'vcf',
            'vowelcount',
            'vv',
            'weather',
            'wordcount',
            'time',
            'worldclock',
            'muteuser',
            'unmuteuser',
            'text2pdf',
            'convert'
        ].forEach(command =>
            addCommandOnce(cmdNames, command)
        );
    }

    if (cat === 'group') {
        [
            'join',
            'listonline',
            'cancelkick',
            'introcard',
            'getgrouppic',
            'disapproveall',
            'editsettings',
            'totalmembers',
            'opentime',
            'closetime',
            'creategc',
            'gcsettings',
            'tagadmin',
            'akf',
            'restelink',
            'userid',
            'antipromote',
            'antidemote'
        ].forEach(command =>
            addCommandOnce(cmdNames, command)
        );
    }

    if (cat === 'channel') {
        addCommandOnce(cmdNames, 'idch');
    }

    if (cat === 'download') {
        [
            'video',
            'play'
        ].forEach(command =>
            addCommandOnce(cmdNames, command)
        );
    }

    if (cat === 'games') {
        [
            'blackjack',
            'slot',
            'racing'
        ].forEach(command =>
            addCommandOnce(cmdNames, command)
        );
    }

    if (cat === 'fun') {
        [
            'hack',
            'insult',
            'quote',
            'fakeblank'
        ].forEach(command =>
            addCommandOnce(cmdNames, command)
        );
    }
}

function getCategoryData() {
    const liveRegistry = globalThis._botCommandCategories;

    if (liveRegistry && liveRegistry.size > 0) {
        const allCats = [...liveRegistry.keys()];

        for (const cat of ['games', 'owner', 'fun']) {
            if (!allCats.includes(cat)) {
                allCats.push(cat);
            }
        }

        const ordered = [
            ...CATEGORY_ORDER.filter(c => allCats.includes(c)),
            ...allCats
                .filter(c => !CATEGORY_ORDER.includes(c))
                .sort()
        ];

        const catData = [];
        let totalCmds = 0;

        for (const cat of ordered) {
            const cmdNames = [
                ...new Set(liveRegistry.get(cat) || [])
            ];

            addForcedCommands(cat, cmdNames);

            if (!cmdNames.length) continue;

            totalCmds += cmdNames.length;

            catData.push({
                cat,
                cmdNames
            });
        }

        return {
            catData,
            totalCmds
        };
    }

    let allCats = [];

    try {
        allCats = fs.readdirSync(CMDS_DIR).filter(item => {
            try {
                return fs.statSync(
                    path.join(CMDS_DIR, item)
                ).isDirectory();
            } catch {
                return false;
            }
        });
    } catch (error) {
        console.error(
            '[MENU] Failed to read commands directory:',
            error
        );

        return {
            catData: [],
            totalCmds: 0
        };
    }

    for (const cat of ['owner', 'fun']) {
        if (!allCats.includes(cat)) {
            allCats.push(cat);
        }
    }

    const ordered = [
        ...CATEGORY_ORDER.filter(c => allCats.includes(c)),
        ...allCats
            .filter(c => !CATEGORY_ORDER.includes(c))
            .sort()
    ];

    const catData = [];
    let totalCmds = 0;

    for (const cat of ordered) {
        const names = [];

        try {
            const categoryPath = path.join(CMDS_DIR, cat);

            const files = fs.readdirSync(categoryPath)
                .filter(file => file.endsWith('.js'));

            for (const file of files) {
                try {
                    const filePath = path.join(
                        categoryPath,
                        file
                    );

                    const mod = require(filePath);
                    const raw = mod.default || mod;

                    const list = Array.isArray(raw)
                        ? raw
                        : raw?.name
                            ? [raw]
                            : [];

                    for (const cmd of list) {
                        if (cmd && cmd.name) {
                            addCommandOnce(
                                names,
                                cmd.name
                            );
                        }
                    }
                } catch (error) {
                    console.error(
                        `[MENU] Failed loading ${cat}/${file}:`,
                        error.message
                    );
                }
            }
        } catch (error) {
            console.error(
                `[MENU] Failed reading category ${cat}:`,
                error.message
            );
        }

        addForcedCommands(cat, names);

        if (!names.length) continue;

        totalCmds += names.length;

        catData.push({
            cat,
            cmdNames: names
        });
    }

    return {
        catData,
        totalCmds
    };
}

function getPlatform() {
    if (process.env.DYNO) return 'Heroku';
    if (process.env.RAILWAY_ENVIRONMENT) return 'Railway';
    if (process.env.RENDER) return 'Render';

    return 'VPS';
}

function getUptime() {
    const s = Math.floor(process.uptime());

    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;

    return `${h}h ${m}m ${sec}s`;
}

function getUsage() {
    const memory = process.memoryUsage();

    const usedMB =
        memory.heapUsed / 1024 / 1024;

    const totalMB =
        memory.heapTotal / 1024 / 1024;

    const percent = totalMB > 0
        ? Math.min(
            100,
            Math.max(
                0,
                (usedMB / totalMB) * 100
            )
        )
        : 0;

    return {
        text:
            `${usedMB.toFixed(1)} MB of ` +
            `${totalMB.toFixed(1)} MB`,

        percent
    };
}

function getSpeed(msg) {
    if (msg && msg._botReceivedAt) {
        return `${Date.now() - msg._botReceivedAt}ms`;
    }

    return 'N/A';
}

function getBar(percent) {
    const total = 12;

    const filled = Math.round(
        (percent / 100) * total
    );

    return (
        '[' +
        '█'.repeat(filled) +
        '░'.repeat(total - filled) +
        '] ' +
        Math.round(percent) +
        '%'
    );
}

function getLoadingBar(percent) {
    const total = 10;

    const filled = Math.round(
        (percent / 100) * total
    );

    return (
        '▰'.repeat(filled) +
        '▱'.repeat(total - filled) +
        ` ${percent}%`
    );
}

/* ========================= CATEGORY TEXT ========================= */

function formatCategory(cat, cmdNames) {
    const label =
        CATEGORY_LABELS[cat] ||
        cat.toUpperCase();

    const lines = [];

    lines.push(`┏━━❐◁ *${label}*`);

    for (const cmd of cmdNames) {
        lines.push(`┃➽ ${cmd}`);
    }

    lines.push('┗━━❐◁');

    return lines.join('\n');
}

/* ========================= BUILD ONE CONTINUOUS MENU ========================= */

function buildMenu(
    botName,
    prefix,
    owner,
    mode,
    msg
) {
    const {
        catData,
        totalCmds
    } = getCategoryData();

    const usage = getUsage();

    const lines = [];

    lines.push(`┏▣ ◈ *${botName}* ◈`);
    lines.push(`┃ *OWNER* : ${owner}`);
    lines.push(`┃ *PREFIX* : [ ${prefix} ]`);
    lines.push(`┃ *HOST* : ${getPlatform()}`);
    lines.push(`┃ *PLUGINS* : ${totalCmds}`);
    lines.push(`┃ *MODE* : ${mode}`);
    lines.push(`┃ *VERSION* : ${BOT_VERSION}`);
    lines.push(`┃ *SPEED* : ${getSpeed(msg)}`);
    lines.push(`┃ *UPTIME* : ${getUptime()}`);
    lines.push(`┃ *USAGE* : ${usage.text}`);
    lines.push(`┃ *RAM* : ${getBar(usage.percent)}`);
    lines.push('┗▣');

    // Read More 1: Keep immediately after the upper menu.
    lines.push('');
    lines.push(getReadMore());
    lines.push('');

    // Six additional Read More markers distributed
    // throughout the category list.
    const totalCategories = catData.length;

    const extraMarkers = READ_MORE_COUNT - 1;

    const markerPositions = new Set();

    for (let i = 1; i <= extraMarkers; i++) {
        const position = Math.floor(
            (i * totalCategories) /
            READ_MORE_COUNT
        );

        if (
            position > 0 &&
            position < totalCategories
        ) {
            markerPositions.add(position);
        }
    }

    // Preserve all categories in one continuous message.
    for (let i = 0; i < catData.length; i++) {
        if (markerPositions.has(i)) {
            lines.push('');
            lines.push(getReadMore());
            lines.push('');
        }

        const item = catData[i];

        lines.push(formatCategory(
            item.cat,
            item.cmdNames
        ));
    }

    lines.push('');
    lines.push('> Powered by ᴄʜʀɪꜱ ɢᴀᴀᴊᴜ');

    return {
        message: lines.join('\n'),
        totalCmds
    };
}

/* ========================= SEND ONE MENU MESSAGE ========================= */

async function sendNormalMenu(
    sock,
    chatId,
    msg,
    menuText
) {
    try {
        if (fs.existsSync(CUSTOM_MENU_IMAGE)) {
            const img = fs.readFileSync(CUSTOM_MENU_IMAGE);

            await sock.sendMessage(
                chatId,
                {
                    image: img,
                    mimetype: 'image/jpeg',
                    caption: menuText
                },
                {
                    quoted: msg
                }
            );

            console.log('[MENU] Menu image and caption sent.');
            return;
        }
    } catch (error) {
        console.error(
            '[MENU] Image sending failed:',
            error.message
        );
    }

    await sock.sendMessage(
        chatId,
        {
            text: menuText
        },
        {
            quoted: msg
        }
    );

    console.log('[MENU] Single continuous menu sent.');
}

/* ========================= MENU COMMAND ========================= */

module.exports = {
    name: 'menu',

    aliases: [
        'help',
        'cmds',
        'commands',
        'list'
    ],

    description: 'Show all available bot commands',

    category: 'utility',

    async execute(
        sock,
        msg,
        args,
        prefix,
        ctx
    ) {
        const chatId = msg.key.remoteJid;

        try {
            const botName =
                getBotName() ||
                'GAAJU-MD-ULTRA';

            const p =
                prefix ||
                cfg.PREFIX ||
                '.';

            const owner =
                cfg.OWNER_NAME ||
                'Chris Gaaju';

            const mode =
                (cfg.MODE || 'public').toUpperCase();

            const loadingMessage = await sock.sendMessage(
                chatId,
                {
                    text:
                        'GAAJU-ULTRA LOADING... ' +
                        getLoadingBar(0)
                },
                {
                    quoted: msg
                }
            );

            for (
                let step = 1;
                step <= LOADING_STEPS;
                step++
            ) {
                await sleep(
                    LOADING_DURATION / LOADING_STEPS
                );

                const percent =
                    Math.round(
                        (step / LOADING_STEPS) * 100
                    );

                await sock.sendMessage(
                    chatId,
                    {
                        text:
                            'GAAJU-ULTRA LOADING... ' +
                            getLoadingBar(percent),
                        edit: loadingMessage.key
                    }
                );
            }

            const {
                message
            } = buildMenu(
                botName,
                p,
                owner,
                mode,
                msg
            );

            await sendNormalMenu(
                sock,
                chatId,
                msg,
                message
            );

        } catch (error) {
            console.error('[MENU ERROR]', error);

            try {
                await sock.sendMessage(
                    chatId,
                    {
                        text:
                            '❌ Menu failed to load. ' +
                            'Please check the bot console for the error.'
                    },
                    {
                        quoted: msg
                    }
                );
            } catch {}
        }
    }
};
