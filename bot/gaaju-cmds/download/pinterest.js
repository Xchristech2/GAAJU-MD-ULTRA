
'use strict';

// ===== PINTEREST API =====
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const NEXRAY = 'https://api.nexray.eu.cc';

async function dlFetchJson(url, { timeout = 45000 } = {}) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/json' },
    signal: AbortSignal.timeout(timeout)
  });

  const text = await res.text();
  let data;

  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`invalid JSON (HTTP ${res.status})`);
  }

  if (!res.ok || data?.status === false) {
    throw new Error(data?.error || data?.message || `HTTP ${res.status}`);
  }

  return data;
}

async function tryChain(label, attempts) {
  const errors = [];

  for (const attempt of attempts) {
    try {
      const out = await attempt();
      if (out) return out;
      errors.push('empty result');
    } catch (e) {
      errors.push(e?.message || String(e));
    }
  }

  throw new Error(`${label}: ${errors.join(' | ')}`);
}

function pickLink(obj, keys) {
  if (!obj || typeof obj !== 'object') return null;

  for (const key of keys) {
    const v = obj[key];
    if (typeof v === 'string' && /^https?:\/\//i.test(v)) {
      return v;
    }
  }

  return null;
}

async function resolvePinterestSearch(query) {
  const d = await dlFetchJson(
    `${NEXRAY}/search/pinterest?q=${encodeURIComponent(query)}`,
    { timeout: 45000 }
  );

  const list = Array.isArray(d.result) ? d.result : [];

  const out = list.map(item => {
    if (typeof item === 'string') {
      return { image: item, pin: '' };
    }

    return {
      image: item.images_url || item.image || item.thumbnail || item.url || item.media || '',
      pin: item.pin || item.link || '',
      title: item.grid_title || item.title || item.description || ''
    };
  }).filter(x => x.image && /^https?:\/\//i.test(x.image));

  if (!out.length) {
    throw new Error('pinterest search: no results');
  }

  return out;
}

async function pinterestScrape(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'text/html' },
    signal: AbortSignal.timeout(30000)
  });

  if (!res.ok) {
    throw new Error(`pinterest page HTTP ${res.status}`);
  }

  const html = await res.text();

  let video =
    html.match(/<meta property="og:video" content="([^"]+)"/)?.[1] ||
    html.match(/"videoUrl":"([^"]+)"/)?.[1] || '';

  let image =
    html.match(/<meta property="og:image" content="([^"]+)"/)?.[1] || '';

  if (!video) {
    const vm = html.match(/https:\\?\/\\?\/v\.pinimg\.com\\?\/videos\\?\/[^"\\]+\.mp4/);

    if (vm) {
      video = vm[0].replace(/\\\//g, '/');
    }
  }

  if (!image) {
    const im = html.match(/https:\/\/i\.pinimg\.com\/originals\/[^\s"')\\]+/);

    if (im) {
      image = im[0];
    }
  }

  const title =
    html.match(/<meta property="og:title" content="([^"]+)"/)?.[1] ||
    'Pinterest';

  if (!video && !image) {
    throw new Error('pinterest scrape: no media');
  }

  return {
    video,
    image,
    title,
    provider: 'scrape'
  };
}

async function resolvePinterestPin(url) {
  return tryChain('Pinterest pin', [
    async () => {
      const d = await dlFetchJson(
        `${NEXRAY}/downloader/pinterest?url=${encodeURIComponent(url)}`,
        { timeout: 45000 }
      );

      const r = d.result || {};

      const video = pickLink(r, [
        'video',
        'video_url',
        'download_url'
      ]);

      const image = pickLink(r, [
        'image',
        'thumbnail',
        'url'
      ]);

      if (!video && !image) {
        throw new Error('nexray pinterest: no media');
      }

      return {
        video: video || '',
        image: image || '',
        title: r.title || r.description || 'Pinterest',
        provider: 'nexray'
      };
    },

    () => pinterestScrape(url)
  ]);
}

// ===== END OF PINTEREST API =====

module.exports = {
  name: "pin",
  aliases: ["pinterest", "pindl"],
  description: "Download Pinterest image/video",
  category: "download",

  async execute(_0x10935b, _0x406676, _0x2cfcba, _0x4596d9, _0xc1f309) {
    const jid = _0x406676.key.remoteJid;
    const query = _0x2cfcba.join(" ").trim();

    if (!query) {
      return _0x10935b.sendMessage(jid, {
        text: `📌 *PINTEREST DOWNLOADER*

Usage: ${_0x4596d9}pin <url>

Search: ${_0x4596d9}pin <keyword>`
      }, {
        quoted: _0x406676
      });
    }

    try {
      const isUrl = /pinterest\.com|pin\.it/i.test(query);

      if (!isUrl) {
        const results = await resolvePinterestSearch(query);
        const picks = results.slice(0, 5);

        for (const item of picks) {
          await _0x10935b.sendMessage(jid, {
            image: {
              url: item.image
            },
            caption: `📌 *PINTEREST SEARCH*

🔎 Search: ${query}`
          }, {
            quoted: _0x406676
          }).catch(() => {});
        }

        return;
      }

      const result = await resolvePinterestPin(query);
      const media = result.video || result.image;

      if (!media) {
        throw new Error("No download URL returned");
      }

      const isVideo = !!result.video;

      const caption = `📌 *PINTEREST DOWNLOADER*

📝 Title: ${result.title || 'Pinterest'}`;

      if (isVideo) {
        await _0x10935b.sendMessage(jid, {
          video: {
            url: media
          },
          caption
        }, {
          quoted: _0x406676
        });
      } else {
        await _0x10935b.sendMessage(jid, {
          image: {
            url: media
          },
          caption
        }, {
          quoted: _0x406676
        });
      }

    } catch (error) {
      await _0x10935b.sendMessage(jid, {
        text: `📌 *PINTEREST DOWNLOADER*

❌ Status: Failed
⚠️ Reason: ${error.message}`
      }, {
        quoted: _0x406676
      });
    }
  }
};
