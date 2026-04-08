import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { useAudio } from '../../src/contexts/AudioContext';
import { LinearGradient } from 'expo-linear-gradient';
import PlayerControls from '../../src/components/PlayerControls';
import WaveformSeekbar from '../../src/components/WaveformSeekbar';
import AlbumArtwork from '../../src/components/AlbumArtwork';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withTiming,
  useSharedValue,
  withSequence,
} from 'react-native-reanimated';
import { useEffect } from 'react';

const { width } = Dimensions.get('window');
const ARTWORK_SIZE = width - 80;

export default function PlayerTabScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const {
    currentTrack,
    isPlaying,
    isLoading,
    position,
    duration,
    togglePlayPause,
    seekTo,
    skipNext,
    skipPrevious,
    repeatMode,
    setRepeatMode,
    shuffle,
    setShuffle,
  } = useAudio();

  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.2);

  useEffect(() => {
    if (isPlaying) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 2500 }),
          withTiming(1, { duration: 2500 })
        ),
        -1, true
      );
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.7, { duration: 1500 }),
          withTiming(0.2, { duration: 1500 })
        ),
        -1, true
      );
    } else {
      scale.value = withTiming(1);
      glowOpacity.value = withTiming(0.15);
    }
  }, [isPlaying]);

  const artworkAnim = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const glowAnim = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  if (!currentTrack) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
        <LinearGradient colors={[colors.primary + '25', 'transparent']} style={styles.gradient} />
        <View style={styles.emptyState}>
          <View style={[styles.emptyIcon, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <Ionicons name="musical-notes" size={56} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucun morceau</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Sélectionnez un titre depuis la bibliothèque
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/(tabs)/')}
          >
            <Ionicons name="library" size={18} color={NIDALUM_COLORS.background} />
            <Text style={styles.emptyBtnText}>Bibliothèque</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Quick-action buttons (same card style as IA Studio capabilities)
  const ACTIONS = [
    { id: 'fav', icon: 'heart-outline', label: 'Favoris', color: '#FF4466' },
    { id: 'eq', icon: 'options', label: 'Equalizer', color: colors.primary },
    { id: 'lyrics', icon: 'text', label: 'Paroles', color: NIDALUM_COLORS.secondary },
    { id: 'queue', icon: 'list', label: 'File', color: '#00AAFF' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      <LinearGradient
        colors={[colors.primary + '25', NIDALUM_COLORS.secondary + '08', 'transparent']}
        style={styles.gradient}
      />

      <SafeAreaView style={styles.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

          {/* Header — same pattern as IA Studio */}
          <View style={styles.header}>
            <View style={[styles.headerIcon, { backgroundColor: colors.primary + '20' }]}>
              <Ionicons name="play" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.brandName, { color: colors.primary }]}>NIDALUM</Text>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Player</Text>
            <Text style={[styles.headerSub, { color: colors.textSecondary }]}>
              Lecture en cours
            </Text>
          </View>

          {/* Artwork Card */}
          <View style={styles.section}>
            <View style={[styles.artworkCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
              <View style={styles.artworkCenter}>
                <Animated.View style={[styles.artworkGlow, { backgroundColor: colors.primary }, glowAnim]} />
                <Animated.View style={[styles.artworkInner, artworkAnim]}>
                  <AlbumArtwork
                    size={ARTWORK_SIZE}
                    title={currentTrack.title}
                    artist={currentTrack.artist}
                    genre={currentTrack.genre}
                    mood={currentTrack.mood}
                    primaryColor={colors.primary}
                  />
                </Animated.View>
              </View>
            </View>
          </View>

          {/* Track Info Card — same card style as IA Studio capCard */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>PISTE EN COURS</Text>
            <View style={[styles.infoCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: NIDALUM_COLORS.secondary + '20' }]}>
                  <Ionicons name="disc" size={24} color={NIDALUM_COLORS.secondary} />
                </View>
                <View style={styles.infoText}>
                  <Text style={[styles.trackTitle, { color: colors.text }]} numberOfLines={1}>
                    {currentTrack.title}
                  </Text>
                  <Text style={[styles.trackArtist, { color: colors.textSecondary }]} numberOfLines={1}>
                    {currentTrack.artist} • {currentTrack.album || 'Album inconnu'}
                  </Text>
                </View>
                {currentTrack.mood && (
                  <View style={[styles.moodPill, { backgroundColor: colors.primary + '20' }]}>
                    <Text style={[styles.moodPillText, { color: colors.primary }]}>
                      {currentTrack.mood.toUpperCase()}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* Seekbar Card */}
          <View style={styles.section}>
            <View style={[styles.seekCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
              <WaveformSeekbar
                position={position}
                duration={duration}
                onSeek={seekTo}
                primaryColor={colors.primary}
                secondaryColor={NIDALUM_COLORS.secondary}
              />
              <View style={styles.timeRow}>
                <Text style={[styles.timeText, { color: colors.textSecondary }]}>{fmt(position)}</Text>
                <Text style={[styles.timeText, { color: colors.textSecondary }]}>{fmt(duration)}</Text>
              </View>
            </View>
          </View>

          {/* Controls */}
          <View style={styles.controlsWrap}>
            <PlayerControls
              isPlaying={isPlaying}
              isLoading={isLoading}
              onPlayPause={togglePlayPause}
              onNext={skipNext}
              onPrevious={skipPrevious}
              repeatMode={repeatMode}
              onRepeatToggle={() => {
                const modes: Array<'off' | 'one' | 'all'> = ['off', 'one', 'all'];
                const idx = modes.indexOf(repeatMode);
                setRepeatMode(modes[(idx + 1) % modes.length]);
              }}
              shuffle={shuffle}
              onShuffleToggle={() => setShuffle(!shuffle)}
              primaryColor={colors.primary}
            />
          </View>

          {/* Quick Actions — IA Studio card style */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>ACTIONS RAPIDES</Text>
            {ACTIONS.map((a) => (
              <TouchableOpacity
                key={a.id}
                style={[styles.actionCard, { backgroundColor: NIDALUM_COLORS.surface }]}
                onPress={() => {
                  if (a.id === 'eq') router.push('/equalizer');
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.actionIcon, { backgroundColor: a.color + '20' }]}>
                  <Ionicons name={a.icon as any} size={22} color={a.color} />
                </View>
                <Text style={[styles.actionLabel, { color: colors.text }]}>{a.label}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>

          <View style={{ height: 120 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 350 },
  safe: { flex: 1 },
  scroll: { paddingBottom: 40 },

  /* Header — mirrors IA Studio */
  header: { alignItems: 'center', paddingTop: 16, paddingBottom: 20 },
  headerIcon: {
    width: 56, height: 56, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  brandName: { fontSize: 14, fontWeight: '900', letterSpacing: 4, marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  headerSub: { fontSize: 13, marginTop: 4 },

  /* Section */
  section: { paddingHorizontal: 20, marginBottom: 16 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: 10 },

  /* Artwork Card */
  artworkCard: { borderRadius: 16, padding: 16, alignItems: 'center' },
  artworkCenter: { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  artworkGlow: {
    position: 'absolute',
    width: ARTWORK_SIZE + 30, height: ARTWORK_SIZE + 30,
    borderRadius: (ARTWORK_SIZE + 30) / 2,
  },
  artworkInner: { borderRadius: ARTWORK_SIZE * 0.08, overflow: 'hidden' },

  /* Info Card — same as capCard */
  infoCard: { borderRadius: 16, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  infoIcon: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  infoText: { flex: 1, marginLeft: 14 },
  trackTitle: { fontSize: 16, fontWeight: '800' },
  trackArtist: { fontSize: 13, marginTop: 2 },
  moodPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  moodPillText: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },

  /* Seekbar Card */
  seekCard: { borderRadius: 16, padding: 16 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  timeText: { fontSize: 12, fontWeight: '600' },

  /* Controls */
  controlsWrap: { paddingHorizontal: 20, marginBottom: 16 },

  /* Action Cards — same as capCard */
  actionCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, padding: 16, marginBottom: 10,
  },
  actionIcon: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  actionLabel: { flex: 1, marginLeft: 14, fontSize: 15, fontWeight: '800' },

  /* Empty */
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyIcon: {
    width: 120, height: 120, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  emptyTitle: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', marginBottom: 28 },
  emptyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 24, paddingVertical: 14, borderRadius: 28,
  },
  emptyBtnText: { fontSize: 15, fontWeight: '800', color: NIDALUM_COLORS.background },
});
