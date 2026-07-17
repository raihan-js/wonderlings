import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { thumbUrl } from './youtube';
import { colors } from './theme';

// Web-only tile: the native react-native-webview player doesn't run in a
// browser, so on web we embed a real YouTube <iframe>. Browsers block
// autoplay-with-sound, so we autoplay muted and leave the player controls
// visible (click unmute / play). This file is used ONLY for `expo start --web`;
// the phone/APK uses ReelItem.js unchanged.
export default function ReelItem({ video, isActive, width, height }) {
  const src =
    `https://www.youtube.com/embed/${video.id}` +
    `?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3`;

  return (
    <View style={[styles.page, { width, height }]}>
      {isActive ? (
        <iframe
          key={video.id}
          title={video.title || video.id}
          src={src}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          style={{ border: 'none', width, height, backgroundColor: '#000' }}
        />
      ) : (
        <Image source={{ uri: thumbUrl(video.id) }} style={{ width, height }} resizeMode="contain" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.black, justifyContent: 'center' },
});
