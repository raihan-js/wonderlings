import React, { useRef, useState, useCallback } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { posterUrl, thumbUrl } from './youtube';
import { colors } from './theme';

// Full-screen poster shown while the player loads (or for off-screen pages).
// Uses YouTube's true 9:16 oardefault image so it fills like a reel; falls back
// to the 16:9 thumbnail only if that doesn't exist (e.g. a parent-added video).
function Poster({ id, width, height }) {
  const [uri, setUri] = useState(posterUrl(id));
  return (
    <Image
      source={{ uri }}
      style={{ width, height }}
      resizeMode="cover"
      onError={() => uri !== thumbUrl(id) && setUri(thumbUrl(id))}
    />
  );
}

// One full-screen page of the vertical feed. Only the active page mounts a
// real player; the rest show a lightweight thumbnail for performance.
export default function ReelItem({
  video,
  isActive,
  width,
  height,
  autoAdvance,
  muted,
  locked,
  onEnded,
  onError,
}) {
  const playerRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);

  const onState = useCallback(
    (state) => {
      if (state !== 'ended') return;
      // Force the feed forward so a toddler never lands on YouTube's replay /
      // "up next" screen. If auto-advance is off, just loop the current reel.
      if (autoAdvance && onEnded) onEnded();
      else if (playerRef.current) playerRef.current.seekTo(0, true);
    },
    [autoAdvance, onEnded]
  );

  const playing = isActive && !paused;

  return (
    <View style={[styles.page, { width, height }]}>
      {isActive ? (
        <>
          {/* The webview is non-interactive so a toddler can't tap into
              YouTube, open links, or seek. Swipes and pause are handled by
              the transparent layer below. */}
          <View pointerEvents="none" style={styles.fill}>
            <YoutubePlayer
              ref={playerRef}
              height={height}
              width={width}
              play={playing}
              mute={muted}
              videoId={video.id}
              // Android WebView refuses to autoplay by default; this swaps in a
              // desktop UA so YouTube lets the video start on its own — without
              // it, every reel is stuck on an untappable play button.
              forceAndroidAutoplay
              onReady={() => setReady(true)}
              onChangeState={onState}
              onError={() => onError && onError(video)}
              initialPlayerParams={{
                controls: false,
                modestbranding: true,
                rel: false,
                iv_load_policy: 3,
                preventFullScreen: true,
              }}
              webViewStyle={styles.webview}
              webViewProps={{
                allowsInlineMediaPlayback: true,
                mediaPlaybackRequiresUserAction: false,
                androidLayerType: 'hardware',
                scrollEnabled: false,
              }}
            />
          </View>

          {!ready && (
            <View style={styles.fill} pointerEvents="none">
              <Poster id={video.id} width={width} height={height} />
            </View>
          )}

          {/* When LOCKED: a transparent, non-interactive layer so stray taps
              and left/right swipes do nothing — only the list's up/down paging
              responds. When UNLOCKED: tap toggles play/pause. */}
          {locked ? (
            <View style={styles.fill} pointerEvents="none" />
          ) : (
            <Pressable style={styles.fill} onPress={() => setPaused((p) => !p)}>
              {paused && (
                <View style={styles.center} pointerEvents="none">
                  <View style={styles.playBadge}>
                    <Text style={styles.playIcon}>▶</Text>
                  </View>
                </View>
              )}
            </Pressable>
          )}
        </>
      ) : (
        <Poster id={video.id} width={width} height={height} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.black, justifyContent: 'center' },
  fill: { ...StyleSheet.absoluteFillObject, justifyContent: 'center' },
  webview: { backgroundColor: colors.black, opacity: 0.99 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  playBadge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: { color: '#fff', fontSize: 34, marginLeft: 6 },
});
