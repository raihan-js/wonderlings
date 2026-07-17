# Wonderlings 🌱

A private, distraction-free vertical **reels** app for toddlers. It looks and
swipes like YouTube reels, but it can **only** play videos from a whitelist of
hand-picked educational channels — nothing from the open algorithm, and nothing
from India / Pakistan / Bangladesh.

Built with React Native + Expo (SDK 57).

## How the safety works

Wonderlings never searches or browses YouTube. It only ever shows:

1. Videos from the **approved channels** in `src/content.js`
   (Ms Rachel, Super Simple Songs, Sesame Street, Blippi, Numberblocks,
   Gracie's Corner, Khan Academy Kids, Netflix Jr / StoryBots), and
2. Any **single videos you add by hand** in Settings.

Two layers block South Asian content specifically:

- **Whitelist** — only channels you approve are ever fetched, so channels from
  India / Pakistan / Bangladesh simply can't appear.
- **Language guard** — any video whose title contains Devanagari, Bengali,
  Gurmukhi, Gujarati, Tamil, Telugu, Kannada, Malayalam, Sinhala, or
  Arabic/Urdu script is dropped automatically (`BLOCKED_SCRIPT`).

No accounts, no login, no ads, no comments, no "up next" into the wild. The
video itself is not tappable into YouTube — tapping only pauses.

## Content source (no API key needed)

Fresh videos come from YouTube's **public per-channel RSS feeds**
(`feeds/videos.xml?channel_id=…`) — no Google API key, no backend, no cost.
The newest ~12 uploads per channel are pulled, shuffled, and cached on-device.
A set of verified starter videos ships in the app so the feed is full instantly
on first launch / when offline.

## Run it (Android)

1. Install **Expo Go** from the Play Store on the phone/tablet.
2. On your computer, in this folder:
   ```
   npm install      # first time only
   npx expo start
   ```
3. Scan the QR code with Expo Go (same Wi-Fi). Done.

To build a standalone installable APK later:
`npx expo run:android` (needs Android Studio) or use EAS Build.

## For the parent

- **Open Settings:** long-press the small ⚙ in the top-right corner
  (long-press so your child can't reach it by accident).
- **Add a video:** paste any YouTube link.
- **Add a channel:** paste an `@handle` or channel link — it resolves the ID.
- **Toggle channels** on/off, or one-tap add the suggested extras
  (Pinkfong, Baby Einstein, Cocomelon).
- **Loop / mute** toggles, and **Refresh content now**.

## Project layout

```
App.js               app root: loads content, shows the feed + settings
src/content.js       the channel whitelist, starter videos, region block rule
src/youtube.js       RSS fetch + parse, id/url helpers, region filter
src/storage.js       on-device persistence (AsyncStorage)
src/ReelsFeed.js     the vertical snap-paging list
src/ReelItem.js      one full-screen video page (player / thumbnail)
src/SettingsSheet.js parent controls
```
