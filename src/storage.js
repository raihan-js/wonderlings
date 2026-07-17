// Local persistence via AsyncStorage. No accounts, no network — everything
// stays on the device.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_SOURCES } from './content';

const K = {
  sources: '@wonderlings/sources',
  manual: '@wonderlings/manual',
  settings: '@wonderlings/settings',
  cache: '@wonderlings/cache',
  // v2: switched vertical detection from the /shorts/ redirect to the
  // oardefault.jpg 200/404 check — the new key discards any stale results.
  shortsCache: '@wonderlings/vertCache_v2',
};

export const DEFAULT_SETTINGS = {
  autoAdvance: true, // when a reel ends, jump straight to the next one
  muted: false,
  locked: false,
  shortsOnly: true,
  perSource: 15,
};

async function loadJSON(key, fallback) {
  try {
    const s = await AsyncStorage.getItem(key);
    return s ? JSON.parse(s) : fallback;
  } catch (e) {
    return fallback;
  }
}

async function saveJSON(key, val) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(val));
  } catch (e) {
    // ignore write failures
  }
}

export const loadSources = () => loadJSON(K.sources, DEFAULT_SOURCES);
export const saveSources = (s) => saveJSON(K.sources, s);

export const loadManual = () => loadJSON(K.manual, []);
export const saveManual = (m) => saveJSON(K.manual, m);

export const loadSettings = async () => ({
  ...DEFAULT_SETTINGS,
  ...(await loadJSON(K.settings, {})),
});
export const saveSettings = (s) => saveJSON(K.settings, s);

// Cache is { dateKey, videos } so we can refresh the pool once per day.
export const loadCache = () => loadJSON(K.cache, { dateKey: null, videos: [] });
export const saveCache = (obj) => saveJSON(K.cache, obj);

// { videoId: isVertical } — so each video is network-checked at most once.
export const loadShortsCache = () => loadJSON(K.shortsCache, {});
export const saveShortsCache = (c) => saveJSON(K.shortsCache, c);
