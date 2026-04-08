import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, NIDALUM_COLORS } from '../src/contexts/ThemeContext';
import { useAudio } from '../src/contexts/AudioContext';
import { LinearGradient } from 'expo-linear-gradient';
import WaveformSeekbar from '../src/components/WaveformSeekbar';
import PlayerControls from '../src/components/PlayerControls';
import NebulaVisualizer from '../src/components/NebulaVisualizer';
import AlbumArtwork from '../src/components/AlbumArtwork';
import SleepTimer from '../src/components/SleepTimer';
import QueueModal from '../src/components/QueueModal';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withTiming,
  useSharedValue,
  withSequence,
  Easing,
  useAnimatedGestureHandler,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');
const ARTWORK_SIZE = width * 0.65;

export default function PlayerScreen() {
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
          duration: 25000,
          easing: Easing.linear,
        }),
        -1,
        false
      );
      scale.value = withRepeat(
        withSequence(
          withTiming(1.02, { duration: 1500 }),
          withTiming(1, { duration: 1500 })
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

  const handlePlayPause = async () => {
    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    togglePlayPause();
  };

  if (!currentTrack) {
    return (
      <View style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
        <LinearGradient
          colors={[colors.primary + '20', 'transparent']}
          style={styles.gradient}
        />
        <SafeAreaView style={styles.safeArea}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-down" size={28} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.noTrack}>
            <View style={[styles.noTrackIcon, { backgroundColor: NIDALUM_COLORS.surface }]}>
              <Ionicons name="musical-notes" size={64} color={colors.primary} />
            </View>
            <Text style={[styles.noTrackTitle, { color: colors.text }]}>No Track Playing</Text>
            <Text style={[styles.noTrackSubtitle, { color: colors.textSecondary }]}>
              Select a track from your library
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: NIDALUM_COLORS.background }]}>
      {/* Background Effects */}
      <LinearGradient
        colors={[colors.primary + '40', NIDALUM_COLORS.secondary + '15', NIDALUM_COLORS.background]}
        style={styles.gradient}
      />
      <NebulaVisualizer isPlaying={isPlaying} color={colors.primary} />

      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-down" size={28} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={[styles.brandName, { color: colors.primary }]}>NIDALUM</Text>
            <View style={styles.nowPlayingRow}>
              <Ionicons name="disc" size={10} color={NIDALUM_COLORS.secondary} />
              <Text style={[styles.headerTitle, { color: NIDALUM_COLORS.secondary }]}>NOW PLAYING</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.headerButton}>
              <Ionicons name="sparkles" size={22} color={NIDALUM_COLORS.secondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerButton}>
              <Ionicons name="ellipsis-horizontal" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Album Artwork */}
          <View style={styles.artworkContainer}>
            <Animated.View 
              style={[
                styles.artworkGlow, 
                { backgroundColor: colors.primary },
                glowStyle
              ]} 
            />
            <Animated.View style={[styles.artworkWrapper, artworkStyle]}>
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

          {/* Track Info */}
          <View style={styles.trackInfo}>
            <Text style={[styles.trackTitle, { color: colors.text }]} numberOfLines={1}>
              {currentTrack.title}
            </Text>
            <Text style={[styles.trackArtist, { color: colors.textSecondary }]} numberOfLines={1}>
              {currentTrack.artist}
            </Text>
            <Text style={[styles.trackAlbum, { color: colors.textSecondary }]} numberOfLines={1}>
              {currentTrack.album || 'Unknown Album'}
            </Text>
            
            {/* Mood & BPM Badge */}
            {currentTrack.mood && (
              <View style={styles.moodRow}>
                <View style={[styles.moodBadge, { backgroundColor: NIDALUM_COLORS.secondary + '20' }]}>
                  <Ionicons name="analytics" size={12} color={NIDALUM_COLORS.secondary} />
                  <Text style={[styles.moodText, { color: NIDALUM_COLORS.secondary }]}>
                    {currentTrack.mood}
                  </Text>
                </View>
                {currentTrack.tempo && (
                  <View style={[styles.bpmBadge, { backgroundColor: colors.primary + '20' }]}>
                    <Text style={[styles.bpmText, { color: colors.primary }]}>
                      {currentTrack.tempo} BPM
                    </Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Rating */}
          <View style={styles.ratingContainer}>
            {[1, 2, 3, 4, 5].map((star) => (
              <TouchableOpacity key={star} style={styles.starButton}>
                <Ionicons 
                  name={star <= 3 ? "star" : "star-outline"} 
                  size={22} 
                  color={colors.primary} 
                />
              </TouchableOpacity>
            ))}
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
            onPlayPause={handlePlayPause}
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
              <Ionicons 
                name={currentTrack.is_favorite ? "heart" : "heart-outline"} 
                size={24} 
                color={currentTrack.is_favorite ? colors.primary : colors.textSecondary} 
              />
              <Text style={[styles.actionText, { color: colors.textSecondary }]}>Favorite</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => router.push('/equalizer')}
            >
              <Ionicons name="options" size={24} color={colors.textSecondary} />
              <Text style={[styles.actionText, { color: colors.textSecondary }]}>Equalizer</Text>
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

          {/* Audio Info */}
          <View style={[styles.audioInfo, { backgroundColor: NIDALUM_COLORS.surface }]}>
            <View style={styles.audioInfoRow}>
              <Text style={[styles.audioInfoLabel, { color: colors.textSecondary }]}>Format</Text>
              <Text style={[styles.audioInfoValue, { color: colors.text }]}>
                {currentTrack.file_type?.toUpperCase() || 'MP3'} • Hi-Res
              </Text>
            </View>
            <View style={styles.audioInfoRow}>
              <Text style={[styles.audioInfoLabel, { color: colors.textSecondary }]}>Processing</Text>
              <Text style={[styles.audioInfoValue, { color: colors.primary }]}>
                64-bit Float • SoX Resampler
              </Text>
            </View>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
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
    height: height * 0.6,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerCenter: {
    alignItems: 'center',
    gap: 2,
  },
  brandName: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 4,
  },
  nowPlayingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerTitle: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
  },
  artworkContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    marginBottom: 24,
  },
  artworkGlow: {
    position: 'absolute',
    width: ARTWORK_SIZE + 50,
    height: ARTWORK_SIZE + 50,
    borderRadius: (ARTWORK_SIZE + 50) / 2,
  },
  artworkWrapper: {
    borderRadius: ARTWORK_SIZE * 0.08,
    overflow: 'hidden',
  },
  trackInfo: {
    alignItems: 'center',
    paddingHorizontal: 32,
    marginBottom: 16,
  },
  trackTitle: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  trackArtist: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 6,
  },
  trackAlbum: {
    fontSize: 14,
    marginTop: 2,
  },
  moodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  moodText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  bpmBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  bpmText: {
    fontSize: 11,
    fontWeight: '700',
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 8,
  },
  starButton: {
    padding: 4,
  },
  seekbarContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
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
    paddingHorizontal: 24,
    marginTop: 16,
  },
  actionButton: {
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  audioInfo: {
    marginHorizontal: 24,
    marginTop: 24,
    padding: 16,
    borderRadius: 14,
  },
  audioInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  audioInfoLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  audioInfoValue: {
    fontSize: 12,
    fontWeight: '700',
  },
  noTrack: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noTrackIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  noTrackTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  noTrackSubtitle: {
    fontSize: 15,
    marginTop: 8,
  },
});
