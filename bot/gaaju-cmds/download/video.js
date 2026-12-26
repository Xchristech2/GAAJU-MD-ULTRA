'use strict';

const yts = require('yt-search');

const FAA = 'https://api-faa.my.id';
const NEXRAY = 'https://api.nexray.eu.cc';
const DAVID = 'https://apis.davidcyril.name.ng';

const MAX_SIZE = 60 * 1024 * 1024;
const BOT_NAME = 'ɢᴀᴀᴊᴜ ᴍᴅ ᴜʟᴛʀᴀ';

function isYoutubeUrl(text) {
    return /(?:https?:\/\/)?(?:youtu\.be\/|(?:www\.|m\.)?youtube\.com\/)/i.test(String(text || ''));
}

function isHttpUrl(text) {
    try {
        const u = new URL(String(text || ''));
        return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
        return false;
    }
}

function formatDuration(value) {
    if (!value) return 'Unknown';

    if (typeof value === 'number') {
        const h = Math.floor(value / 3600);
        const m = Math.floor((value % 3600) / 60);
        const s = Math.floor(value % 60);

        if (h > 0) {
            return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }

        return `${m}:${String(s).padStart(2, '0')}`;
    }

    if (typeof value === 'string') return value;

    if (typeof value === 'object') {
        if (value.timestamp) return formatDuration(value.timestamp);
        if (value.seconds) return formatDuration(value.seconds);
        if (value.text) return value.text;
    }

    return 'Unknown';
}

function getDownloadUrl(result) {
    if (!result) return null;

    if (typeof result === 'string') {
        return /^https?:\/\//i.test(result) ? result : null;
    }

    if (Array.isArray(result)) {
        for (const item of result) {
            const url = getDownloadUrl(item);
            if (url) return url;
        }
        return null;
    }

    if (typeof result === 'object') {
        const keys = [
            'downloadURL', 'downloadUrl', 'download_url',
            'proxyURL', 'proxyUrl', 'video', 'videoUrl',
            'video_url', 'url', 'link', 'dl_link',
            'download', 'media', 'mp4'
        ];

        for (const key of keys) {
            if (
                typeof result[key] === 'string' &&
                /^https?:\/\//i.test(result[key])
            ) {
                return result[key];
            }
        }

        for (const value of Object.values(result)) {
            if (value && typeof value === 'object') {
                const url = getDownloadUrl(value);
                if (url) return url;
            }
        }
    }

    return null;
}

async function getJson(url, timeout = 45000) {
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

async function downloadVideo(url) {
    const response = await fetch(url, {
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36',
            Accept: '*/*'
        },
        signal: AbortSignal.timeout(90000)
    });

    if (!response.ok) {
        throw new Error(`Download HTTP ${response.status}`);
    }

    const length = parseInt(
        response.headers.get('content-length') || '0',
        10
    );

    if (length > MAX_SIZE) {
        throw new Error('Video is larger than 60 MB');
    }

    const buffer = Buffer.from(await response.arrayBuffer());

    if (buffer.length > MAX_SIZE) {
        throw new Error('Video is larger than 60 MB');
    }

    if (!buffer.length) {
        throw new Error('Downloaded video is empty');
    }

    const head = buffer.slice(0, 64).toString('utf8').toLowerCase();

    if (head.includes('<!doctype') || head.includes('<html')) {
        throw new Error('Link returned HTML, not video');
    }

    return buffer;
}

async function titleFromYoutube(url) {
    try {
        const d = await getJson(
            `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
            15000
        );

        return d?.title || '';
    } catch {
        return '';
    }
}

async function faaYtmp4(url) {
    const d = await getJson(
        `${FAA}/faa/ytmp4?url=${encodeURIComponent(url)}`,
        60000
    );

    const r = d.result || {};
    const link = getDownloadUrl(r);

    if (!link) throw new Error('FAA: no video link');

    return {
        link,
        title: r.title || '',
        duration: r.duration || r.timestamp || r.duration_timestamp || ''
    };
}

async function nexrayYtmp4(url) {
    const d = await getJson(
        `${NEXRAY}/downloader/ytmp4?url=${encodeURIComponent(url)}`,
        90000
    );

    const r = d.result || {};
    const link = getDownloadUrl(r);

    if (!link) throw new Error('Nexray: no video link');

    return {
        link,
        title: r.title || '',
        duration: r.duration || r.timestamp || r.duration_timestamp || ''
    };
}

async function davidYt(url) {
    const d = await getJson(
        `${DAVID}/download/yt?url=${encodeURIComponent(url)}`,
        60000
    );

    const r = d.result || {};
    const link = getDownloadUrl(r);

    if (!link) throw new Error('David Cyril: no video link');

    return {
        link,
        title: r.title || '',
        duration: r.duration || r.timestamp || r.duration_timestamp || ''
    };
}

module.exports = {

    name: 'video',

    aliases: [
        'videodl',
        'hdvideo',
        'vid'
    ],

    description: 'Download a YouTube video or a direct video URL (MP4, max 60 MB)',

    category: 'download',

    async execute(sock, msg, args, prefix) {

        const chatId = msg.key.remoteJid;
        const p = prefix || '.';
        const input = (args || []).join(' ').trim();

        // CLEAN DESIGN - NO BORDERS OR DECORATIVE LINES
        const box = (lines) => [
            ...lines,
            '',
            `© Powered by ${BOT_NAME}`
        ].join('\n');

        // USAGE

        if (!input) {
            return sock.sendMessage(chatId, {
                text: box([
                    '🎬 *VIDEO*',
                    '',
                    `▸ *Usage:* ${p}video <video name or URL>`,
                    `▸ *Example:* ${p}video movie name`,
                    `▸ *Example:* ${p}video https://youtu.be/xxxx`
                ])
            }, { quoted: msg });
        }

        try {

            await sock.sendMessage(chatId, {
                react: {
                    text: '📥',
                    key: msg.key
                }
            }).catch(() => {});

            // FIND SOURCE

            let title = '';
            let duration = 'Unknown';
            let buffer = null;
            const errors = [];

            if (isHttpUrl(input) && !isYoutubeUrl(input)) {

                // DIRECT VIDEO LINK

                buffer = await downloadVideo(input);
                title = 'Video';

            } else {

                let videoUrl = isYoutubeUrl(input) ? input : null;
                let video = null;

                if (!videoUrl) {
                    const search = await yts(input);
                    video = search?.videos?.[0];

                    if (!video?.url) {
                        throw new Error(
                            `No YouTube results found for "${input.slice(0, 60)}"`
                        );
                    }

                    videoUrl = video.url;
                    title = video.title || input;
                    duration = formatDuration(video.seconds || video.timestamp);

                } else {
                    title = await titleFromYoutube(videoUrl);

                    try {
                        const search = await yts(videoUrl);
                        video = search?.videos?.[0];

                        if (video) {
                            title = video.title || title;
                            duration = formatDuration(
                                video.seconds || video.timestamp
                            );
                        }
                    } catch {}
                }

                const attempts = [
                    () => faaYtmp4(videoUrl),
                    () => davidYt(videoUrl),
                    () => nexrayYtmp4(videoUrl)
                ];

                for (const attempt of attempts) {
                    try {
                        const source = await attempt();
                        const buf = await downloadVideo(source.link);

                        buffer = buf;
                        title = source.title || title || 'Video';

                        if (source.duration) {
                            duration = formatDuration(source.duration);
                        }

                        break;

                    } catch (e) {
                        errors.push(e?.message || String(e));
                    }
                }

                if (!buffer) {
                    throw new Error(
                        errors.join(' | ') || 'All download sources failed'
                    );
                }
            }

            // SEND VIDEO

            const size = (buffer.length / 1024 / 1024).toFixed(2);

            const safeTitle = (title || 'video')
                .replace(/[<>:"/\\|?*\x00-\x1F]/g, '')
                .trim()
                .substring(0, 80) || 'video';

            const caption = box([
                '🎬 *VIDEO DOWNLOADER*',
                '',
                `▸ *Movie Name:* ${title.slice(0, 80)}`,
                `▸ *Duration:* ${duration}`,
                `▸ *Size:* ${size} MB`,
                `▸ *Format:* MP4`,
                `▸ *Status:* ✅ Downloaded`
            ]);

            await sock.sendMessage(chatId, {
                video: buffer,
                mimetype: 'video/mp4',
                fileName: `${safeTitle}.mp4`,
                caption
            }, { quoted: msg });

            // SUCCESS REACTION

            await sock.sendMessage(chatId, {
                react: {
                    text: '✅',
                    key: msg.key
                }
            }).catch(() => {});

        } catch (error) {

            console.error('[VIDEO ERROR]', error);

            await sock.sendMessage(chatId, {
                react: {
                    text: '❌',
                    key: msg.key
                }
            }).catch(() => {});

            await sock.sendMessage(chatId, {
                text: box([
                    '❌ *VIDEO DOWNLOAD FAILED*',
                    '',
                    `▸ *Reason:* ${String(
                        error?.message || 'Unknown error'
                    ).slice(0, 150)}`
                ])
            }, { quoted: msg });
        }
    }
};
