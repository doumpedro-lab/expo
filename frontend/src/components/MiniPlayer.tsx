import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, NIDALUM_COLORS } from '../contexts/ThemeContext';
import { useAudio } from '../contexts/AudioContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withTiming,
  useSharedValue,
  withSequence,
} from 'react-native-reanimated';
import { useEffect } from 'react';

export default function MiniPlayer() {
  const { colors } = useTheme();
  const { currentTrack, isPlaying, togglePlayPause, position, duration, skipNext, skipPrevious, isLoading } = useAudio();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Calculate tab bar height to position above it
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'android' ? 20 : 25);
  const tabBarHeight = Platform.OS === 'ios' ? 85 : 70 + bottomPad;

  const pulse = useSharedValue(1);
  const glow = useSharedValue(0.3);

  useEffect(() => {
    if (isPlaying) {
      pulse.value = withRepeat(
        withSequence(withTiming(1.05, { duration: 800 }), withTiming(1, { duration: 800 })),
        -1, true
      );
      glow.value = withRepeat(
        withSequence(withTiming(0.6, { duration: 800 }), withTiming(0.3, { duration: 800 })),
        -1, true
      );
    } else {
      pulse.value = withTiming(1);
      glow.value = withTiming(0.2);
    }
  }, [isPlaying]);

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.value }));

  if (!currentTrack) return null;

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: NIDALUM_COLORS.surface, borderTopColor: NIDALUM_COLORS.border, bottom: tabBarHeight }]}
      activeOpacity={0.95}
      onPress={() => router.push('/player')}
    >
      {/* Progress */}
      <View style={[styles.progressTrack, { backgroundColor: NIDALUM_COLORS.surfaceLight }]}>
        <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: colors.primary }]} />
      </View>

      <View style={styles.content}>
        {/* Artwork thumbnail */}
        <View style={styles.artWrap}>
          <Animated.View style={[styles.artGlow, { backgroundColor: colors.primary }, glowStyle]} />
          <Animated.View style={pulseStyle}>
            {currentTrack.artwork ? (
              <Image source={{ uri: currentTrack.artwork }} style={styles.artImage} />
            ) : (
              <View style={[styles.artFallback, { backgroundColor: NIDALUM_COLORS.surfaceLight }]}>
                <Ionicons name={isPlaying ? 'radio' : 'disc'} size={18} color={colors.primary} />
              </View>
            )}
          </Animated.View>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {currentTrack.title}
          </Text>
          <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
            {currentTrack.artist}
          </Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.ctrlBtn}
            onPress={(e) => { e.stopPropagation(); skipPrevious(); }}
          >
            <Ionicons name="play-skip-back" size={20} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.ctrlBtn}
            onPress={(e) => { e.stopPropagation(); togglePlayPause(); }}
            disabled={isLoading}
          >
            <Ionicons
              name={isLoading ? 'hourglass' : isPlaying ? 'pause' : 'play'}
              size={26}
              color={colors.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.ctrlBtn}
            onPress={(e) => { e.stopPropagation(); skipNext(); }}
          >
            <Ionicons name="play-skip-forward" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
  },
  progressTrack: { height: 3 },
  progressFill: { height: '100%' },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  artWrap: { position: 'relative' },
  artGlow: {
    position: 'absolute',
    width: 48, height: 48, borderRadius: 10,
    top: -2, left: -2,
  },
  artImage: { width: 44, height: 44, borderRadius: 8 },
  artFallback: {
    width: 44, height: 44, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  info: { flex: 1, marginLeft: 12 },
  title: { fontSize: 14, fontWeight: '700' },
  artist: { fontSize: 12, marginTop: 2 },
  controls: { flexDirection: 'row', alignItems: 'center' },
  ctrlBtn: { padding: 8 },
});
