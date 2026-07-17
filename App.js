import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useKeepAwake } from 'expo-keep-awake';

import ReelsFeed from './src/ReelsFeed';
import SettingsSheet from './src/SettingsSheet';
import { SEED_VIDEOS, CONTENT_VERSION } from './src/content';
import {
  fetchAllSources,
  filterToShorts,
  shuffle,
  dedupe,
  isBlockedTitle,
  todayKey,
} from './src/youtube';
import {
  loadSources,
  loadManual,
  loadSettings,
  loadCache,
  saveCache,
  saveSettings,
  loadShortsCache,
  saveShortsCache,
  DEFAULT_SETTINGS,
} from './src/storage';
import { colors } from './src/theme';

export default function App() {
  useKeepAwake(); // don't let the screen sleep during playback

  const { width, height } = useWindowDimensions();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [sources, setSources] = useState([]);
  const [manual, setManual] = useState([]);
  const shortsCacheRef = useRef({});

  const locked = !!settings.locked;

  // Combine manual + fetched into a clean, deduped, region-filtered pool.
  const buildPool = useCallback(
    (manualList, fetched) =>
      dedupe([...(manualList || []), ...(fetched || [])]).filter(
        (v) => !isBlockedTitle(v.title || '')
      ),
    []
  );

  const refresh = useCallback(
    async (srcs, manualList, set) => {
      setRefreshing(true);
      try {
        const fetched = await fetchAllSources(srcs, set.perSource);
        let feedVids = fetched.filter((v) => !isBlockedTitle(v.title || ''));

        // Keep only true vertical Shorts (parent-added videos are exempt).
        if (set.shortsOnly) {
          const { shorts, cache } = await filterToShorts(feedVids, shortsCacheRef.current);
          shortsCacheRef.current = cache;
          saveShortsCache(cache);
          feedVids = shorts;
        }

        let pool = buildPool(manualList, feedVids);
        if (pool.length === 0) pool = buildPool(manualList, SEED_VIDEOS);
        setVideos(shuffle(pool)); // randomize order
        saveCache({ dateKey: todayKey(), version: CONTENT_VERSION, videos: pool });
      } catch (e) {
        // keep whatever is already showing
      }
      setRefreshing(false);
    },
    [buildPool]
  );

  const init = useCallback(async () => {
    const [srcs, man, set, cache, shortsCache] = await Promise.all([
      loadSources(),
      loadManual(),
      loadSettings(),
      loadCache(),
      loadShortsCache(),
    ]);
    setSources(srcs);
    setManual(man);
    setSettings(set);
    shortsCacheRef.current = shortsCache || {};

    const fresh =
      cache && cache.videos && cache.videos.length > 0 &&
      cache.version === CONTENT_VERSION && cache.dateKey === todayKey();
    // Show something instantly: today's cached pool, else the built-in seed.
    const instant = fresh ? cache.videos : buildPool(man, SEED_VIDEOS);
    setVideos(shuffle(instant));
    setLoading(false);

    // Refresh when the cache is stale, a new day, or content version changed.
    if (!fresh) refresh(srcs, man, set);
  }, [buildPool, refresh]);

  useEffect(() => {
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSettingsChange = useCallback(
    ({ sources: s, manual: m, settings: st, refresh: doRefresh }) => {
      const nextS = s || sources;
      const nextM = m || manual;
      const nextSet = st || settings;
      if (s) setSources(s);
      if (m) setManual(m);
      if (st) setSettings(st);
      if (doRefresh) refresh(nextS, nextM, nextSet);
    },
    [sources, manual, settings, refresh]
  );

  const setLocked = useCallback(
    (val) => {
      const next = { ...settings, locked: val };
      setSettings(next);
      saveSettings(next);
    },
    [settings]
  );

  // Drop a video that fails to play (private / removed / not embeddable).
  const onVideoError = useCallback((bad) => {
    setVideos((prev) => prev.filter((v) => v.id !== bad.id));
  }, []);

  if (loading) {
    return (
      <View style={styles.splash}>
        <Text style={styles.logo}>Wonderlings</Text>
        <ActivityIndicator color={colors.accent} style={{ marginTop: 18 }} />
      </View>
    );
  }

  // On web (desktop browser) keep the feed a phone-shaped column so vertical
  // Shorts fill it; on the phone it's just the full screen.
  const feedW = Platform.OS === 'web' ? Math.min(width, 430) : width;

  return (
    <View style={styles.root}>
      <StatusBar hidden />

      <View style={[styles.stage, { width: feedW, height }]}>
        {videos.length > 0 ? (
          <ReelsFeed
            videos={videos}
            width={feedW}
            height={height}
            autoAdvance={settings.autoAdvance}
            muted={settings.muted}
            locked={locked}
            onError={onVideoError}
          />
        ) : (
          <View style={styles.splash}>
            <Text style={styles.logo}>Wonderlings</Text>
            <Text style={styles.sub}>
              No videos yet. Long-press the ⚙ to add channels.
            </Text>
          </View>
        )}

        {/* Lock: tap to lock; long-press to unlock (so a child can't unlock). */}
        <Pressable
          style={[styles.pill, locked && styles.pillLocked]}
          onPress={() => !locked && setLocked(true)}
          onLongPress={() => locked && setLocked(false)}
          delayLongPress={600}
          hitSlop={10}
        >
          <Text style={styles.pillIcon}>{locked ? '🔒' : '🔓'}</Text>
        </Pressable>

        {/* Settings gear — only shown while unlocked (the child lock hides it),
            so a simple tap opens it. Long-press also works. */}
        {!locked && (
          <Pressable
            style={styles.gear}
            onPress={() => setSettingsOpen(true)}
            onLongPress={() => setSettingsOpen(true)}
            hitSlop={12}
          >
            <Text style={styles.gearIcon}>⚙</Text>
          </Pressable>
        )}

        {refreshing && <View style={styles.refreshDot} pointerEvents="none" />}
      </View>

      <SettingsSheet
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        sources={sources}
        manual={manual}
        settings={settings}
        onChange={onSettingsChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.black, alignItems: 'center', justifyContent: 'center' },
  stage: { position: 'relative', overflow: 'hidden', backgroundColor: colors.black },
  splash: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  logo: { color: colors.accent, fontSize: 34, fontWeight: '900', letterSpacing: 0.5 },
  sub: { color: colors.sub, fontSize: 14, marginTop: 12, textAlign: 'center' },
  pill: {
    position: 'absolute',
    top: 46,
    left: 14,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  pillLocked: { backgroundColor: 'rgba(124,92,255,0.55)' },
  pillIcon: { fontSize: 18 },
  gear: {
    position: 'absolute',
    top: 46,
    right: 14,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  gearIcon: { color: 'rgba(255,255,255,0.65)', fontSize: 20 },
  refreshDot: {
    position: 'absolute',
    top: 54,
    alignSelf: 'center',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.good,
  },
});
