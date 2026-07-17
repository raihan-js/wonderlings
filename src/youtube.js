// Network + parsing helpers. No API key required — we read YouTube's public
// per-channel and per-playlist RSS feeds, plus the keyless oEmbed endpoint.

import { BLOCKED_SCRIPT } from './content';

export function decodeEntities(s = '') {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)));
}

export function isBlockedTitle(title = '') {
  return BLOCKED_SCRIPT.test(title);
}

export function thumbUrl(id) {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

// Original-aspect-ratio thumbnail — for a vertical Short this is a true 9:16
// image, so it makes a clean full-screen poster while the player loads.
export function posterUrl(id) {
  return `https://i.ytimg.com/vi/${id}/oardefault.jpg`;
}

// Accepts a raw 11-char id, or any watch / youtu.be / shorts / embed URL.
export function parseVideoId(input = '') {
  const s = String(input).trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m = s.match(/(?:v=|\/shorts\/|youtu\.be\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/);
  return m ? m[1] : null;
}

// Accepts a raw PL... id or any URL containing list=PL...
export function parsePlaylistId(input = '') {
  const s = String(input).trim();
  if (/^PL[A-Za-z0-9_-]{16,}$/.test(s)) return s;
  const m = s.match(/[?&]list=(PL[A-Za-z0-9_-]{16,})/);
  return m ? m[1] : null;
}

function feedUrl(source) {
  return source.type === 'playlist'
    ? `https://www.youtube.com/feeds/videos.xml?playlist_id=${source.id}`
    : `https://www.youtube.com/feeds/videos.xml?channel_id=${source.id}`;
}

// Fetch the latest videos for one whitelisted source (channel or playlist).
export async function fetchSourceVideos(source, max = 15) {
  const res = await fetch(feedUrl(source));
  if (!res.ok) throw new Error(`feed ${res.status}`);
  const xml = await res.text();
  const entries = xml.split('<entry>').slice(1); // drop feed-level header
  const out = [];
  for (const e of entries) {
    const idMatch = e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    if (!idMatch) continue;
    const titleMatch = e.match(/<title>([^<]+)<\/title>/);
    const authorMatch = e.match(/<name>([^<]+)<\/name>/); // per-entry uploader
    const title = decodeEntities(titleMatch ? titleMatch[1] : '');
    if (isBlockedTitle(title)) continue; // second-layer region block
    out.push({
      id: idMatch[1],
      title,
      channelName: authorMatch ? decodeEntities(authorMatch[1]) : source.name,
    });
    if (out.length >= max) break;
  }
  return out;
}

// Fetch every enabled source, in gentle parallel batches; ignore failures.
export async function fetchAllSources(sources, perSource = 15, concurrency = 8) {
  const enabled = (sources || []).filter((s) => s.enabled !== false);
  const out = [];
  for (let i = 0; i < enabled.length; i += concurrency) {
    const batch = enabled.slice(i, i + concurrency);
    const settled = await Promise.allSettled(
      batch.map((s) => fetchSourceVideos(s, perSource))
    );
    for (const r of settled) if (r.status === 'fulfilled') out.push(...r.value);
  }
  return out;
}

// Playlist title via its RSS feed (the first <title> before any <entry>).
export async function fetchPlaylistTitle(playlistId) {
  try {
    const res = await fetch(
      `https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`
    );
    if (!res.ok) return null;
    const xml = await res.text();
    const head = xml.split('<entry>')[0];
    const m = head.match(/<title>([^<]+)<\/title>/);
    return m ? decodeEntities(m[1]) : null;
  } catch (e) {
    return null;
  }
}

// Resolve a channel ID from a UC id, /channel/ URL, @handle, or custom URL.
export async function resolveChannelId(input = '') {
  const s = String(input).trim();
  let m = s.match(/channel\/(UC[A-Za-z0-9_-]{22})/);
  if (m) return m[1];
  if (/^UC[A-Za-z0-9_-]{22}$/.test(s)) return s;

  let pageUrl;
  if (/^https?:\/\//.test(s)) pageUrl = s;
  else if (s.startsWith('@')) pageUrl = `https://www.youtube.com/${s}`;
  else pageUrl = `https://www.youtube.com/@${s}`;

  const res = await fetch(pageUrl, { headers: { 'Accept-Language': 'en-US,en' } });
  const html = await res.text();
  m =
    html.match(/channel\/(UC[A-Za-z0-9_-]{22})/) ||
    html.match(/"channelId":"(UC[A-Za-z0-9_-]{22})"/) ||
    html.match(/"externalId":"(UC[A-Za-z0-9_-]{22})"/);
  return m ? m[1] : null;
}

// Look up a single video's title + channel with the keyless oEmbed endpoint.
export async function fetchVideoMeta(id) {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`
    );
    if (res.ok) {
      const j = await res.json();
      return {
        title: decodeEntities(j.title || 'Video'),
        channelName: j.author_name || 'YouTube',
      };
    }
  } catch (e) {
    // ignore
  }
  return { title: 'Video', channelName: 'Added by you' };
}

// Is this video a real vertical (9:16) reel? YouTube only generates the
// "original aspect ratio" thumbnail (oardefault.jpg) for non-16:9 uploads, i.e.
// portrait Shorts — a normal landscape video 404s. This is a plain 200/404
// check on the image CDN, so it has none of the redirect-URL flakiness the old
// youtube.com/shorts/<id> HEAD had on Android. Returns true / false, or null if
// the check couldn't be made (e.g. offline, or CORS on web preview).
export async function isVertical(id) {
  try {
    const r = await fetch(posterUrl(id), { method: 'HEAD' });
    if (r.status === 200) return true;
    if (r.status === 404) return false;
    return null;
  } catch (e) {
    return null;
  }
}

// Keep only true vertical reels. Uses a persisted { id: bool } cache so each id
// is network-checked at most once.
export async function filterToShorts(videos, cache = {}, concurrency = 8) {
  const nextCache = { ...cache };
  const result = [];
  const toCheck = [];

  for (const v of videos) {
    if (nextCache[v.id] === true) { result.push(v); continue; }
    if (nextCache[v.id] === false) continue;
    toCheck.push(v);
  }

  for (let i = 0; i < toCheck.length; i += concurrency) {
    const batch = toCheck.slice(i, i + concurrency);
    const flags = await Promise.all(batch.map((v) => isVertical(v.id)));
    batch.forEach((v, k) => {
      if (flags[k] === true) { nextCache[v.id] = true; result.push(v); }
      else if (flags[k] === false) { nextCache[v.id] = false; }
      // null => unknown; leave uncached and exclude for now
    });
  }

  return { shorts: result, cache: nextCache };
}

export function shuffle(arr) {
  const a = [...(arr || [])];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function dedupe(list) {
  const seen = new Set();
  const out = [];
  for (const v of list || []) {
    if (v && v.id && !seen.has(v.id)) {
      seen.add(v.id);
      out.push(v);
    }
  }
  return out;
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}
