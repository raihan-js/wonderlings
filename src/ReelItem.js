import React, { useRef, useState, useCallback } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { posterUrl, thumbUrl } from './youtube';
import { colors } from './theme';

// Injected into the player WebView. Does two jobs:
// 1. Fill: react-native-youtube-iframe hard-codes the player to a 16:9 box
//    (`.container{padding-bottom:56.25%}`), so we override the CSS to fill the
//    whole screen — the 9:16 video then fills edge-to-edge like a real reel.
// 2. Autoplay + sound: Android/YouTube only allow unattended autoplay while
//    MUTED, so we retry mute()->playVideo() (mute first!) until the player is
//    actually playing. THEN, once it's playing, we unmute FROM INSIDE the
//    WebView. Doing the unmute here (not via a React prop) is what fixes the
//    "plays but silent" bug: the library drops any mute/unmute command sent
//    before it reports ready, and the video often starts before that — so the
//    prop-driven unmute got swallowed. From in here it always lands.
// `wantSound` is baked in per-mount from the parent's mute setting.
const buildPlayerJS = (wantSound) => `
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

    var n = 0;
    var iv = setInterval(function () {
      n++;
      try {
        if (window.player && typeof player.getPlayerState === 'function') {
          if (player.getPlayerState() === 1) {
            // Playing! It autoplayed muted; now bring the sound up right here.
            if (${wantSound ? 'true' : 'false'}) { player.unMute(); player.setVolume(100); }
            clearInterval(iv);
            return;
          }
          player.mute();       // MUTE first...
          player.playVideo();  // ...then play, so the browser allows it
        }
      } catch (e) {}
      if (n > 30) clearInterval(iv); // give up after ~15s
    }, 400);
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
  // TEMPORARY on-screen diagnostic (rdy / player-state / error) so we can see on
  // the device why a reel isn't playing. Remove once playback is confirmed.
  const [dbgState, setDbgState] = useState('·');
  const [dbgErr, setDbgErr] = useState('·');

  const onState = useCallback(
    (state) => {
      setDbgState(state);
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
              onError={(e) => {
                setDbgErr(String(e)); // keep the on-screen diagnostic...
                if (onError) onError(video); // ...AND auto-skip the broken video
              }}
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
                injectedJavaScript: buildPlayerJS(!muted),
              }}
            />
          </View>

          {/* TEMPORARY diagnostic overlay — screenshot this if a reel won't play. */}
          <View style={styles.dbg} pointerEvents="none">
            <Text style={styles.dbgText}>
              {video.id} · rdy:{ready ? 'Y' : 'N'} · st:{dbgState} · snd:
              {muted ? 'off' : soundOn ? 'Y' : 'N'} · err:{dbgErr}
            </Text>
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
  dbg: {
    position: 'absolute',
    top: 92,
    alignSelf: 'center',
    maxWidth: '92%',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dbgText: { color: '#ffd400', fontSize: 12, fontWeight: '700' },
});
