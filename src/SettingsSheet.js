import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  Switch,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { colors } from './theme';
import { SUGGESTED_SOURCES } from './content';
import {
  parseVideoId,
  parsePlaylistId,
  fetchVideoMeta,
  fetchPlaylistTitle,
  resolveChannelId,
} from './youtube';
import { saveSources, saveManual, saveSettings } from './storage';

// Parent controls. No password — the gear that opens this is only visible while
// the feed is unlocked, so a locked feed keeps a toddler out.
export default function SettingsSheet({
  visible,
  onClose,
  sources,
  manual,
  settings,
  onChange,
}) {
  const [videoInput, setVideoInput] = useState('');
  const [sourceInput, setSourceInput] = useState('');
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');

  const flash = (msg) => {
    setNote(msg);
    setTimeout(() => setNote(''), 2600);
  };

  const commitSources = (next) => {
    saveSources(next);
    onChange({ sources: next, refresh: true });
  };
  const commitManual = (next) => {
    saveManual(next);
    onChange({ manual: next, refresh: true });
  };
  const commitSettings = (next) => {
    saveSettings(next);
    onChange({ settings: next });
  };
  const commitSettingsRefresh = (next) => {
    saveSettings(next);
    onChange({ settings: next, refresh: true });
  };

  // --- videos ---
  const addVideo = async () => {
    const id = parseVideoId(videoInput);
    if (!id) return flash('That doesn’t look like a YouTube link.');
    if (manual.some((v) => v.id === id)) {
      setVideoInput('');
      return flash('Already added.');
    }
    setBusy('video');
    const meta = await fetchVideoMeta(id);
    commitManual([{ id, ...meta }, ...manual]);
    setBusy('');
    setVideoInput('');
    flash('Video added ✓');
  };
  const removeVideo = (id) => commitManual(manual.filter((v) => v.id !== id));

  // --- sources (playlist or channel) ---
  const addSource = async () => {
    const raw = sourceInput.trim();
    if (!raw) return;
    setBusy('source');

    const pl = parsePlaylistId(raw);
    if (pl) {
      if (sources.some((s) => s.id === pl)) {
        setBusy('');
        setSourceInput('');
        return flash('Already added.');
      }
      const name = (await fetchPlaylistTitle(pl)) || 'Playlist';
      commitSources([{ id: pl, name, region: 'custom', type: 'playlist', enabled: true }, ...sources]);
      setBusy('');
      setSourceInput('');
      return flash('Playlist added ✓');
    }

    const cid = await resolveChannelId(raw);
    setBusy('');
    if (!cid) return flash('Couldn’t find that channel or playlist.');
    if (sources.some((s) => s.id === cid)) {
      setSourceInput('');
      return flash('Already added.');
    }
    const name = raw.replace(/^@/, '').replace(/^https?:\/\/(www\.)?youtube\.com\//, '') || 'Channel';
    commitSources([{ id: cid, name, region: 'custom', type: 'channel', enabled: true }, ...sources]);
    setSourceInput('');
    flash('Channel added ✓');
  };

  const toggleSource = (id) =>
    commitSources(
      sources.map((s) => (s.id === id ? { ...s, enabled: !(s.enabled !== false) } : s))
    );
  const removeSource = (id) => commitSources(sources.filter((s) => s.id !== id));

  const quickAdd = (s) => {
    if (sources.some((x) => x.id === s.id)) return flash('Already added.');
    commitSources([{ ...s, enabled: true }, ...sources]);
    flash(`${s.name} added ✓`);
  };

  const notYetAdded = SUGGESTED_SOURCES.filter((s) => !sources.some((c) => c.id === s.id));
  const enabledCount = sources.filter((s) => s.enabled !== false).length;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.h1}>Wonderlings</Text>
          <Pressable onPress={onClose} hitSlop={12} style={styles.doneBtn}>
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View style={styles.shield}>
            <Text style={styles.shieldText}>
              🛡️ Only the creators below can appear. Hindi / Bengali / Tamil
              (India & Bangladesh) titles are auto-blocked. Islamic / Arabic
              content is allowed.
            </Text>
            <Text style={[styles.shieldText, { marginTop: 8 }]}>
              🔒 Child lock: tap the lock on the feed to lock (only up/down
              swipes work). Long-press it to unlock.
            </Text>
          </View>

          {/* Playback */}
          <Text style={styles.section}>Playback</Text>
          <Row
            label="Vertical Shorts only"
            hint="Show only true vertical Shorts (recommended)."
            value={settings.shortsOnly}
            onChange={(v) => commitSettingsRefresh({ ...settings, shortsOnly: v })}
          />
          <Row
            label="Auto-play next reel"
            hint="When a reel ends, jump straight to the next one (no swiping)."
            value={settings.autoAdvance}
            onChange={(v) => commitSettings({ ...settings, autoAdvance: v })}
          />
          <Row
            label="Start muted"
            hint="Begin with sound off (tap a video to play/pause)."
            value={settings.muted}
            onChange={(v) => commitSettings({ ...settings, muted: v })}
          />

          {/* Add one video */}
          <Text style={styles.section}>Add a single video</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Paste a YouTube video link…"
              placeholderTextColor={colors.sub}
              autoCapitalize="none"
              autoCorrect={false}
              value={videoInput}
              onChangeText={setVideoInput}
            />
            <Pressable style={styles.addBtn} onPress={addVideo} disabled={busy === 'video'}>
              {busy === 'video' ? <ActivityIndicator color="#000" /> : <Text style={styles.addText}>Add</Text>}
            </Pressable>
          </View>
          {manual.map((v) => (
            <View key={v.id} style={styles.itemRow}>
              <Text style={styles.itemName} numberOfLines={1}>🎬 {v.title || v.id}</Text>
              <Pressable onPress={() => removeVideo(v.id)} hitSlop={8}>
                <Text style={styles.remove}>Remove</Text>
              </Pressable>
            </View>
          ))}

          {/* Sources */}
          <Text style={styles.section}>Sources · {enabledCount} on</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              placeholder="Add a playlist or channel link…"
              placeholderTextColor={colors.sub}
              autoCapitalize="none"
              autoCorrect={false}
              value={sourceInput}
              onChangeText={setSourceInput}
            />
            <Pressable style={styles.addBtn} onPress={addSource} disabled={busy === 'source'}>
              {busy === 'source' ? <ActivityIndicator color="#000" /> : <Text style={styles.addText}>Add</Text>}
            </Pressable>
          </View>

          {sources.map((s) => (
            <View key={s.id} style={styles.itemRow}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {s.type === 'playlist' ? '📃 ' : '📺 '}
                  {s.name}
                </Text>
                <Text style={styles.itemSub}>
                  {s.type === 'playlist' ? 'Playlist' : 'Channel · latest'} · {s.region}
                </Text>
              </View>
              <Switch
                value={s.enabled !== false}
                onValueChange={() => toggleSource(s.id)}
                trackColor={{ true: colors.accent2, false: colors.line }}
                thumbColor="#fff"
              />
              <Pressable onPress={() => removeSource(s.id)} hitSlop={8} style={{ marginLeft: 12 }}>
                <Text style={styles.remove}>✕</Text>
              </Pressable>
            </View>
          ))}

          {notYetAdded.length > 0 && (
            <>
              <Text style={styles.section}>Suggested (tap to add)</Text>
              <View style={styles.chips}>
                {notYetAdded.map((s) => (
                  <Pressable key={s.id} style={styles.chip} onPress={() => quickAdd(s)}>
                    <Text style={styles.chipText}>+ {s.name}</Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}

          <Pressable style={styles.refreshBtn} onPress={() => onChange({ refresh: true })}>
            <Text style={styles.refreshText}>↻ Refresh content now</Text>
          </Pressable>

          <View style={{ height: 40 }} />
        </ScrollView>

        {!!note && (
          <View style={styles.toast} pointerEvents="none">
            <Text style={styles.toastText}>{note}</Text>
          </View>
        )}
      </View>
    </Modal>
  );
}

function Row({ label, hint, value, onChange }) {
  return (
    <View style={styles.itemRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemName}>{label}</Text>
        {!!hint && <Text style={styles.itemSub}>{hint}</Text>}
      </View>
      <Switch
        value={!!value}
        onValueChange={onChange}
        trackColor={{ true: colors.accent2, false: colors.line }}
        thumbColor="#fff"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    paddingTop: 54,
    paddingBottom: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomColor: colors.line,
    borderBottomWidth: 1,
  },
  h1: { color: colors.accent, fontSize: 24, fontWeight: '900' },
  doneBtn: { backgroundColor: colors.accent, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  doneText: { color: '#000', fontWeight: '800' },
  body: { padding: 20 },
  shield: {
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
  },
  shieldText: { color: colors.sub, fontSize: 13, lineHeight: 19 },
  section: { color: colors.text, fontSize: 16, fontWeight: '800', marginTop: 22, marginBottom: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: {
    flex: 1,
    backgroundColor: colors.card,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#fff',
  },
  addBtn: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
    minWidth: 62,
    alignItems: 'center',
  },
  addText: { color: '#000', fontWeight: '800' },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomColor: colors.line,
    borderBottomWidth: 1,
  },
  itemName: { color: '#fff', fontSize: 15, fontWeight: '600' },
  itemSub: { color: colors.sub, fontSize: 12, marginTop: 2 },
  remove: { color: colors.danger, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    backgroundColor: colors.card,
    borderColor: colors.accent2,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipText: { color: '#fff', fontWeight: '700' },
  refreshBtn: {
    marginTop: 26,
    backgroundColor: colors.accent2,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
  },
  refreshText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  toast: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    backgroundColor: '#000',
    borderColor: colors.line,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
  },
  toastText: { color: '#fff', fontWeight: '600' },
});
