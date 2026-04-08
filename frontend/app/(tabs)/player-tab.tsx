import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Image,
  Alert,
  ActivityIndicator,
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
import { api } from '../../src/services/api';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withTiming,
  useSharedValue,
  withSequence,
} from 'react-native-reanimated';
import { useEffect, useState } from 'react';

const { width } = Dimensions.get('window');
const ARTWORK_SIZE = Math.min(width - 80, 320);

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
    dspActive,
    setDspActive,
    toggleFavorite,
  } = useAudio();

  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.15);
  const [generatingCover, setGeneratingCover] = useState(false);
  const [generatedArtwork, setGeneratedArtwork] = useState<string | null>(null);

  // Reset generated artwork when track changes
  useEffect(() => {
    setGeneratedArtwork(null);
  }, [currentTrack?.id]);

  const generateAICover = async () => {
    if (!currentTrack || generatingCover) return;
    
    setGeneratingCover(true);
    try {
      const result = await api.generateCover(
        currentTrack.title,
        currentTrack.artist,
        currentTrack.genre,
        currentTrack.mood,
      );
      if (result && result.image_base64) {
        setGeneratedArtwork(`data:image/png;base64,${result.image_base64}`);
      }
    } catch (err) {
      console.error('Error generating cover:', err);
      Alert.alert('Erreur', 'Impossible de generer la pochette IA');
    }
    setGeneratingCover(false);
  };

  useEffect(() => {
    if (isPlaying) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 2500 }),
          withTiming(1, { duration: 2500 })
        ), -1, true
      );
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 1500 }),
          withTiming(0.15, { duration: 1500 })
        ), -1, true
      );
    } else {
      scale.value = withTiming(1);
      glowOpacity.value = withTiming(0.1);
    }
  }, [isPlaying]);

  const artworkAnim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const glowAnim = useAnimatedStyle(() => ({ opacity: glowOpacity.value }));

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
          <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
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

  const isFav = currentTrack.is_favorite;

  // Actions with working handlers
  const ACTIONS = [
    {
      id: 'fav', icon: isFav ? 'heart' : 'heart-outline', label: isFav ? 'Retirer des favoris' : 'Ajouter aux favoris',
      color: '#FF4466',
      onPress: () => {
        toggleFavorite(currentTrack.id);
        Alert.alert(isFav ? 'Retiré' : 'Ajouté aux favoris', currentTrack.title);
      },
    },
    {
      id: 'eq', icon: 'options', label: 'Equalizer',
      color: colors.primary,
      onPress: () => router.push('/(tabs)/equalizer-tab'),
    },
    {
      id: 'lyrics', icon: 'text', label: 'Paroles',
      color: NIDALUM_COLORS.secondary,
      onPress: () => router.push('/lyrics'),
    },
    {
      id: 'queue', icon: 'list', label: 'File d\'attente',
      color: '#00AAFF',
      onPress: () => Alert.alert('File d\'attente', '12 titres dans la file'),
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      <LinearGradient
        colors={[colors.primary + '25', NIDALUM_COLORS.secondary + '08', 'transparent']}
        style={styles.gradient}
      />

      <SafeAreaView style={styles.safe}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          decelerationRate="normal"
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.headerIcon, { backgroundColor: colors.primary + '20' }]}>
              <Ionicons name="play" size={28} color={colors.primary} />
            </View>
            <Text style={[styles.brandName, { color: colors.primary }]}>NIDALUM</Text>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Player</Text>
          </View>

          {/* Artwork */}
          <View style={styles.artSection}>
            <View style={[styles.artCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
              <View style={styles.artCenter}>
                <Animated.View style={[styles.artGlow, { backgroundColor: colors.primary }, glowAnim]} />
                <Animated.View style={artworkAnim}>
                  {currentTrack.artwork || generatedArtwork ? (
                    <Image
                      source={{ uri: generatedArtwork || currentTrack.artwork }}
                      style={[styles.artImage, { borderRadius: ARTWORK_SIZE * 0.06 }]}
                    />
                  ) : (
                    <TouchableOpacity onPress={generateAICover} disabled={generatingCover} activeOpacity={0.8}>
                      <AlbumArtwork
                        size={ARTWORK_SIZE}
                        title={currentTrack.title}
                        artist={currentTrack.artist}
                        genre={currentTrack.genre}
                        mood={currentTrack.mood}
                        primaryColor={colors.primary}
                      />
                      {generatingCover ? (
                        <View style={styles.coverOverlay}>
                          <ActivityIndicator size="large" color={NIDALUM_COLORS.secondary} />
                          <Text style={styles.coverOverlayText}>Generation IA...</Text>
                        </View>
                      ) : (
                        <View style={styles.coverOverlay}>
                          <Ionicons name="sparkles" size={32} color={NIDALUM_COLORS.secondary} />
                          <Text style={styles.coverOverlayText}>Generer Cover IA</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  )}
                </Animated.View>
              </View>
            </View>
          </View>

          {/* Track Info */}
          <View style={styles.section}>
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
                {currentTrack.genre && (
                  <View style={[styles.genrePill, { backgroundColor: colors.primary + '20' }]}>
                    <Text style={[styles.genreText, { color: colors.primary }]}>
                      {currentTrack.genre?.toUpperCase()}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          </View>

          {/* DSP Active Badge */}
          {dspActive && (
            <View style={styles.section}>
              <TouchableOpacity
                style={[styles.dspBadge, { backgroundColor: NIDALUM_COLORS.primary + '15', borderColor: NIDALUM_COLORS.primary + '40' }]}
                onPress={() => setDspActive(!dspActive)}
                activeOpacity={0.7}
              >
                <Animated.View style={[styles.dspDot, { backgroundColor: colors.primary }, glowAnim]} />
                <Ionicons name="pulse" size={16} color={colors.primary} />
                <Text style={[styles.dspText, { color: colors.primary }]}>IA DSP ACTIVE</Text>
                <Text style={[styles.dspGenre, { color: colors.textSecondary }]}>
                  Optimise pour {currentTrack.genre || 'ce genre'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Seekbar */}
          <View style={styles.section}>
            <View style={[styles.seekCard, { backgroundColor: NIDALUM_COLORS.surface }]}>
              <WaveformSeekbar
                position={position}
                duration={duration || currentTrack.duration}
                onSeek={seekTo}
                primaryColor={colors.primary}
                secondaryColor={NIDALUM_COLORS.secondary}
              />
              <View style={styles.timeRow}>
                <Text style={[styles.timeText, { color: colors.textSecondary }]}>{fmt(position)}</Text>
                <Text style={[styles.timeText, { color: colors.textSecondary }]}>{fmt(duration || currentTrack.duration)}</Text>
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

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>ACTIONS RAPIDES</Text>
            {ACTIONS.map((a) => (
              <TouchableOpacity
                key={a.id}
                style={[styles.actionCard, { backgroundColor: NIDALUM_COLORS.surface }]}
                onPress={a.onPress}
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

          <View style={{ height: 140 }} />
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

  header: { alignItems: 'center', paddingTop: 16, paddingBottom: 12 },
  headerIcon: {
    width: 56, height: 56, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  brandName: { fontSize: 14, fontWeight: '900', letterSpacing: 4, marginBottom: 4 },
  headerTitle: { fontSize: 28, fontWeight: '800' },

  section: { paddingHorizontal: 20, marginBottom: 16 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: 10 },

  /* Artwork */
  artSection: { paddingHorizontal: 20, marginBottom: 16 },
  artCard: { borderRadius: 16, padding: 16, alignItems: 'center' },
  artCenter: { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  artGlow: {
    position: 'absolute',
    width: ARTWORK_SIZE + 30, height: ARTWORK_SIZE + 30,
    borderRadius: (ARTWORK_SIZE + 30) / 2,
  },
  artImage: { width: ARTWORK_SIZE, height: ARTWORK_SIZE },

  /* Info */
  infoCard: { borderRadius: 16, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  infoIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  infoText: { flex: 1, marginLeft: 14 },
  trackTitle: { fontSize: 16, fontWeight: '800' },
  trackArtist: { fontSize: 13, marginTop: 2 },
  genrePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  genreText: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },

  /* Seekbar */
  seekCard: { borderRadius: 16, padding: 16 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  timeText: { fontSize: 12, fontWeight: '600' },

  /* Controls */
  controlsWrap: { paddingHorizontal: 20, marginBottom: 16 },

  /* Actions */
  actionCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, padding: 16, marginBottom: 10,
  },
  actionIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { flex: 1, marginLeft: 14, fontSize: 15, fontWeight: '800' },

  /* DSP Badge */
  dspBadge: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
    borderWidth: 1, gap: 8,
  },
  dspDot: { width: 8, height: 8, borderRadius: 4 },
  dspText: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  dspGenre: { fontSize: 11, flex: 1, textAlign: 'right' },

  /* Empty */
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  emptyIcon: {
    width: 120, height: 120, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  emptyTitle: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  emptySub: { fontSize: 14, textAlign: 'center', marginBottom: 28 },
  emptyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 24, paddingVertical: 14, borderRadius: 28,
  },
  emptyBtnText: { fontSize: 15, fontWeight: '800', color: NIDALUM_COLORS.background },

  /* Cover Overlay */
  coverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  coverOverlayText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
