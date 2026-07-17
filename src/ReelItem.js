import React, { useRef, useState, useCallback } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { posterUrl, thumbUrl } from './youtube';
import { colors } from './theme';

// react-native-youtube-iframe hard-codes the player to a 16:9 box pinned to the
// top (`.container{padding-bottom:56.25%}`), so a vertical reel would only fill
// a thin strip. We inject CSS to make the player fill the whole WebView, then
// the 9:16 video fills the screen edge-to-edge like a real reel.
const FILL_JS = `
(function () {
  try {
    var box = 'top:0!important;left:0!important;right:0!important;bottom:0!important;width:100%!important;height:100%!important;';
    var css =
      'html,body{margin:0;padding:0;width:100%;height:100%;background:#000;overflow:hidden;}' +
      '.container{position:fixed!important;padding:0!important;margin:0!important;' + box + '}' +
      '.video{position:absolute!important;' + box + '}' +
      'iframe{position:absolute!important;border:0!important;' + box + '}';
    var st = document.createElement('style');
    st.appendChild(document.createTextNode(css));
    document.head.appendChild(st);
  } catch (e) {}
})();
true;
`;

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
  // Start every reel muted: Android WebView only allows unattended autoplay when
  // muted. Once it's actually playing we unmute (unless the parent chose muted).
  const [soundOn, setSoundOn] = useState(false);

  const onState = useCallback(
    (state) => {
      if (state === 'playing') {
        setSoundOn(true); // it started on its own — safe to turn the sound on
        return;
      }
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
              // Muted until it starts, then unmuted (see soundOn) — this is what
              // makes it autoplay on its own without the untappable play button.
              mute={muted || !soundOn}
              videoId={video.id}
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
                injectedJavaScript: FILL_JS,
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
