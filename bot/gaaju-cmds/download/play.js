'use strict';

const yts = require('yt-search');
const { getBotName } = require('../../lib/botname');

const FAA = 'https://api-faa.my.id';
const NEXRAY = 'https://api.nexray.eu.cc';
const MAX_AUDIO = 100 * 1024 * 1024;
const TIMEOUT = 60000;

const DEV_NAME = 'Dev Gaaju';
const BOT_NAME = 'GAAJU ULTRA';

function trunc(text, max = 50) {
    if (text && text.length > max) {
        return text.slice(0, max - 1) + '…';
    }
    return text || '';
}

function isYoutubeUrl(text) {
    return /(?:https?:\/\/)?(?:youtu\.be\/|(?:www\.|m\.)?youtube\.com\/)/i.test(String(text || ''));
}

function pickLink(r, keys) {
    if (!r || typeof r !== 'object') return null;
    for (const k of keys) {
        const v = r[k];
        if (typeof v === 'string' && /^https?:\/\//i.test(v)) return v;
    }
    return null;
}

async function getJson(url, timeout = TIMEOUT) {
    const res = await fetch(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36',
            Accept: 'application/json'
        },
        signal: AbortSignal.timeout(timeout)
    });

    const text = await res.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch {
        throw new Error(`Invalid JSON (HTTP ${res.status})`);
    }

    if (!res.ok || data?.status === false || data?.success === false) {
        throw new Error(data?.message || data?.error || `HTTP ${res.status}`);
    }

    return data;
}

async function dlBuffer(url, timeout = 120000) {
    const res = await fetch(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36',
            Accept: '*/*'
        },
        signal: AbortSignal.timeout(timeout)
    });

    if (!res.ok) throw new Error(`Download HTTP ${res.status}`);

    const len = parseInt(res.headers.get('content-length') || '0', 10);

    if (len && len > MAX_AUDIO) {
        throw new Error('Audio is larger than 100 MB');
    }

    const buf = Buffer.from(await res.arrayBuffer());

    if (!buf.length) throw new Error('Downloaded audio is empty');
    if (buf.length > MAX_AUDIO) throw new Error('Audio is larger than 100 MB');

    const head = buf.slice(0, 64).toString('utf8').toLowerCase();

    if (head.includes('<!doctype') || head.includes('<html')) {
        throw new Error('Link returned HTML, not audio');
    }

    if (buf.length < 10000) {
        throw new Error('Downloaded audio is invalid');
    }

    return buf;
}

async function faaYtmp3(url) {
    const d = await getJson(`${FAA}/faa/ytmp3?url=${encodeURIComponent(url)}`);
    const r = d.result || {};
    const link = pickLink(r, ['mp3', 'download_url', 'download', 'url']);

    if (!link) throw new Error('FAA: no audio link');

    return {
        link,
        title: r.title || '',
        thumbnail: r.thumbnail || '',
        duration: r.duration || ''
    };
}

async function nexrayYtplay(query) {
    const d = await getJson(`${NEXRAY}/downloader/ytplay?q=${encodeURIComponent(query)}`);
    const r = d.result || {};
    const link = pickLink(r, ['download_url', 'mp3', 'url', 'download', 'link']);

    if (!link) throw new Error('Nexray: no audio link');

    return {
        link,
        title: r.title || '',
        thumbnail: r.thumbnail || '',
        duration: r.duration || ''
    };
}

async function faaYtplay(query) {
    const d = await getJson(`${FAA}/faa/ytplay?query=${encodeURIComponent(query)}`);
    const r = d.result || {};
    const link = pickLink(r, ['mp3', 'download_url', 'download', 'url']);

    if (!link) throw new Error('FAA play: no audio link');

    return {
        link,
        title: r.title || '',
        thumbnail: r.thumbnail || '',
        duration: r.duration_timestamp || r.duration || ''
    };
}

function formatDuration(value) {
    if (!value || value === 'Unknown') return 'Unknown';

    if (typeof value === 'number') {
        const m = Math.floor(value / 60);
        const s = Math.floor(value % 60);
        return `${m}:${String(s).padStart(2, '0')}`;
    }

    return String(value);
}

module.exports = {

    name: 'play',

    aliases: [
        'music',
        'song',
        'playsong'
    ],

    description: 'Search and play a song from YouTube (MP3)',

    category: 'download',

    async execute(sock, msg, args, prefix) {

        const jid = msg.key.remoteJid;
        const p = prefix || '.';
        const botName = BOT_NAME;
        const query = (args || []).join(' ').trim();

        // CLEAN PLAY DESIGN - NO BORDERS OR DECORATIVE LINES
        const box = (lines) => [
            ...lines,
            '',
            `© Powered By ${DEV_NAME} • ${botName}`
        ].join('\n');

        if (!query) {
            return sock.sendMessage(jid, {
                text: box([
                    '🎵 *PLAY*',
                    '',
                    `▸ *Usage:* ${p}play <song name or YouTube link>`,
                    `▸ *Example:* ${p}play shape of you`
                ])
            }, { quoted: msg });
        }

        try {

            await sock.sendMessage(jid, {
                react: {
                    text: '🎵',
                    key: msg.key
                }
            }).catch(() => {});

            let videoUrl = isYoutubeUrl(query) ? query : null;
            let video = null;

            if (!videoUrl) {
                const search = await yts(query);
                video = search?.videos?.[0];

                if (!video?.url) {
                    throw new Error(`No YouTube results found for "${trunc(query, 60)}"`);
                }

                videoUrl = video.url;
            }

            const attempts = [
                () => faaYtmp3(videoUrl),
                () => nexrayYtplay(videoUrl),
                () => nexrayYtplay(query),
                () => faaYtplay(query)
            ];

            let media = null;
            let buffer = null;
            const errors = [];

            for (const attempt of attempts) {
                try {
                    const found = await attempt();
                    const buf = await dlBuffer(found.link);

                    media = found;
                    buffer = buf;
                    break;

                } catch (e) {
                    errors.push(e?.message || String(e));
                }
            }

            if (!media || !buffer) {
                throw new Error(errors.join(' | ') || 'All download sources failed');
            }

            const title = (
                media.title ||
                video?.title ||
                query ||
                'Unknown Song'
            ).trim();

            const duration = formatDuration(
                media.duration || video?.timestamp || ''
            );

            const thumbnail = media.thumbnail || video?.thumbnail || '';

            const caption = box([
                '🎵 *PLAY*',
                '',
                `▸ *Title:* ${trunc(title, 70)}`,
                `▸ *Length:* ${duration}`,
                `▸ *Quality:* MP3`
            ]);

            let thumbnailBuffer = null;

            if (thumbnail && /^https?:\/\//i.test(thumbnail)) {
                try {
                    const imgRes = await fetch(thumbnail, {
                        signal: AbortSignal.timeout(15000)
                    });

                    if (imgRes.ok) {
                        thumbnailBuffer = Buffer.from(
                            await imgRes.arrayBuffer()
                        );
                    }

                } catch (thumbError) {
                    console.log('[PLAY] Thumbnail failed:', thumbError.message);
                }
            }

            if (thumbnailBuffer && thumbnailBuffer.length > 1000) {
                await sock.sendMessage(jid, {
                    image: thumbnailBuffer,
                    caption
                }, { quoted: msg });

            } else {
                await sock.sendMessage(jid, {
                    text: caption
                }, { quoted: msg });
            }

            const safeTitle = title
                .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
                .trim()
                .substring(0, 80) || 'song';

            await sock.sendMessage(jid, {
                audio: buffer,
                mimetype: 'audio/mpeg',
                ptt: false,
                fileName: `${safeTitle}.mp3`
            }, { quoted: msg });

            await sock.sendMessage(jid, {
                react: {
                    text: '✅',
                    key: msg.key
                }
            }).catch(() => {});

            console.log(`[PLAY] Sent: ${title}`);

        } catch (error) {

            console.error('[PLAY ERROR]', error);

            await sock.sendMessage(jid, {
                react: {
                    text: '❌',
                    key: msg.key
                }
            }).catch(() => {});

            await sock.sendMessage(jid, {
                text: box([
                    '❌ *PLAY FAILED*',
                    '',
                    `▸ *Reason:* ${trunc(error?.message || 'Unknown error', 150)}`
                ])
            }, { quoted: msg });
        }
    }
};
