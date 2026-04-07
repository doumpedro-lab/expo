import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, NIDALUM_COLORS } from '../../src/contexts/ThemeContext';
import { useAudio } from '../../src/contexts/AudioContext';
import { LinearGradient } from 'expo-linear-gradient';
import PlayerControls from '../../src/components/PlayerControls';
import WaveformSeekbar from '../../src/components/WaveformSeekbar';
import NebulaVisualizer from '../../src/components/NebulaVisualizer';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withTiming,
  useSharedValue,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { useEffect } from 'react';

const { width, height } = Dimensions.get('window');
const ARTWORK_SIZE = width * 0.75;

export default function PlayerTabScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const {
    currentTrack,
    isPlaying,
    isLoading,
    position,
    duration,
    volume,
    togglePlayPause,
    seekTo,
    skipNext,
    skipPrevious,
    setVolume,
    repeatMode,
    setRepeatMode,
    shuffle,
    setShuffle,
  } = useAudio();

  // Artwork animations
  const rotation = useSharedValue(0);
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.3);

  useEffect(() => {
    if (isPlaying) {
      rotation.value = withRepeat(
        withTiming(rotation.value + 360, {
          duration: 30000,
          easing: Easing.linear,
        }),
        -1,
        false
      );
      scale.value = withRepeat(
        withSequence(
          withTiming(1.03, { duration: 2000 }),
          withTiming(1, { duration: 2000 })
        ),
        -1,
        true
      );
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 1500 }),
          withTiming(0.3, { duration: 1500 })
        ),
        -1,
        true
      );
    } else {
      rotation.value = withTiming(rotation.value);
      scale.value = withTiming(1);
      glowOpacity.value = withTiming(0.3);
    }
  }, [isPlaying]);

  const artworkStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${rotation.value}deg` },
      { scale: scale.value },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentTrack) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
        <LinearGradient
          colors={[colors.primary + '20', 'transparent']}
          style={styles.gradient}
        />
        <View style={styles.noTrack}>
          <View style={[styles.noTrackIcon, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <Ionicons name="musical-notes" size={64} color={colors.primary} />
          </View>
          <Text style={[styles.noTrackTitle, { color: colors.text }]}>No Track Playing</Text>
          <Text style={[styles.noTrackSubtitle, { color: colors.textSecondary }]}>
            Select a track from your library to start playing
          </Text>
          <TouchableOpacity
            style={[
              styles.goToLibraryButton,
              { 
                backgroundColor: colors.primary,
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.5,
                shadowRadius: 16,
                elevation: 10,
              },
            ]}
            onPress={() => router.push('/(tabs)/')}
          >
            <Ionicons name="library" size={20} color={NIDALUM_COLORS.background} />
            <Text style={[styles.goToLibraryText, { color: NIDALUM_COLORS.background }]}>
              Go to Library
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      {/* Background blur effect */}
      <LinearGradient
        colors={[colors.primary + '30', NIDALUM_COLORS.secondary + '10', NIDALUM_COLORS.background]}
        style={styles.gradient}
      />
      
      {/* Nebula Visualizer */}
      <NebulaVisualizer isPlaying={isPlaying} color={colors.primary} />

      <SafeAreaView style={styles.safeArea}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <View style={styles.nowPlayingBadge}>
            <Ionicons name="disc" size={14} color={colors.primary} />
            <Text style={[styles.nowPlayingText, { color: colors.primary }]}>NOW PLAYING</Text>
          </View>
          <View style={styles.topBarRight}>
            <TouchableOpacity style={styles.topBarButton}>
              <Ionicons name="sparkles" size={22} color={NIDALUM_COLORS.secondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.topBarButton}>
              <Ionicons name="cast" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.topBarButton}>
              <Ionicons name="timer-outline" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Artwork with Glow */}
        <View style={styles.artworkContainer}>
          <Animated.View style={[styles.artworkGlow, { backgroundColor: colors.primary }, glowStyle]} />
          <Animated.View
            style={[
              styles.artwork,
              { backgroundColor: NIDALUM_COLORS.surface },
              artworkStyle,
            ]}
          >
            <LinearGradient
              colors={[colors.primary + '40', NIDALUM_COLORS.secondary + '20', NIDALUM_COLORS.surface]}
              style={styles.artworkGradient}
            >
              <Ionicons name="musical-note" size={80} color={colors.primary} />
            </LinearGradient>
          </Animated.View>
        </View>

        {/* Track Info */}
        <View style={styles.trackInfo}>
          <Text style={[styles.trackTitle, { color: colors.text }]} numberOfLines={1}>
            {currentTrack.title}
          </Text>
          <Text style={[styles.trackArtist, { color: colors.textSecondary }]} numberOfLines={1}>
            {currentTrack.artist} • {currentTrack.album || 'Unknown Album'}
          </Text>
          {currentTrack.mood && (
            <View style={[styles.moodBadge, { backgroundColor: NIDALUM_COLORS.surface }]}>
              <Ionicons name="analytics" size={12} color={NIDALUM_COLORS.secondary} />
              <Text style={[styles.moodText, { color: NIDALUM_COLORS.secondary }]}>
                {currentTrack.mood} • {currentTrack.tempo || '---'} BPM
              </Text>
            </View>
          )}
        </View>

        {/* Waveform Seekbar */}
        <View style={styles.seekbarContainer}>
          <WaveformSeekbar
            position={position}
            duration={duration}
            onSeek={seekTo}
            primaryColor={colors.primary}
            secondaryColor={NIDALUM_COLORS.secondary}
          />
          <View style={styles.timeContainer}>
            <Text style={[styles.timeText, { color: colors.textSecondary }]}>
              {formatTime(position)}
            </Text>
            <Text style={[styles.timeText, { color: colors.textSecondary }]}>
              {formatTime(duration)}
            </Text>
          </View>
        </View>

        {/* Player Controls */}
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

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="heart-outline" size={24} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Favorite</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/equalizer')}
          >
            <Ionicons name="options" size={24} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>EQ</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="text" size={24} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Lyrics</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="list" size={24} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Queue</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.7,
  },
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  nowPlayingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nowPlayingText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  topBarButton: {
    padding: 8,
  },
  artworkContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 20,
  },
  artworkGlow: {
    position: 'absolute',
    width: ARTWORK_SIZE + 40,
    height: ARTWORK_SIZE + 40,
    borderRadius: (ARTWORK_SIZE + 40) / 2,
    opacity: 0.3,
  },
  artwork: {
    width: ARTWORK_SIZE,
    height: ARTWORK_SIZE,
    borderRadius: 24,
    overflow: 'hidden',
  },
  artworkGradient: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackInfo: {
    alignItems: 'center',
    paddingHorizontal: 32,
    marginBottom: 24,
  },
  trackTitle: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  trackArtist: {
    fontSize: 15,
    marginTop: 6,
    fontWeight: '500',
  },
  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 12,
  },
  moodText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  seekbarContainer: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 32,
    marginTop: 'auto',
    paddingBottom: 16,
  },
  actionButton: {
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  noTrack: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  noTrackIcon: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  noTrackTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  noTrackSubtitle: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 32,
  },
  goToLibraryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 28,
  },
  goToLibraryText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
