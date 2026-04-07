import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme, NIDALUM_COLORS } from '../contexts/ThemeContext';
import { useAudio } from '../contexts/AudioContext';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withTiming,
  useSharedValue,
  withSequence,
} from 'react-native-reanimated';
import { useEffect } from 'react';

const { width } = Dimensions.get('window');

export default function MiniPlayer() {
  const { colors } = useTheme();
  const { currentTrack, isPlaying, togglePlayPause, position, duration, skipNext, isLoading } = useAudio();
  const router = useRouter();
  
  const scale = useSharedValue(1);
  const glowOpacity = useSharedValue(0.3);

  useEffect(() => {
    if (isPlaying) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 800 }),
          withTiming(1, { duration: 800 })
        ),
        -1,
        true
      );
      glowOpacity.value = withRepeat(
        withSequence(
          withTiming(0.6, { duration: 800 }),
          withTiming(0.3, { duration: 800 })
        ),
        -1,
        true
      );
    } else {
      scale.value = withTiming(1);
      glowOpacity.value = withTiming(0.3);
    }
  }, [isPlaying]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  if (!currentTrack) return null;

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: NIDALUM_COLORS.surface, borderTopColor: NIDALUM_COLORS.border }]}
      activeOpacity={0.95}
      onPress={() => router.push('/player')}
    >
      {/* Progress Bar */}
      <View style={[styles.progressContainer, { backgroundColor: NIDALUM_COLORS.surfaceLight }]}>
        <View
          style={[
            styles.progressBar,
            { 
              width: `${progress}%`,
              backgroundColor: colors.primary,
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: 0 },
              shadowOpacity: 0.8,
              shadowRadius: 4,
            },
          ]}
        />
      </View>

      <View style={styles.content}>
        {/* Artwork */}
        <View style={styles.artworkContainer}>
          <Animated.View style={[
            styles.artworkGlow, 
            { backgroundColor: colors.primary },
            glowStyle
          ]} />
          <Animated.View style={[
            styles.artwork, 
            { backgroundColor: NIDALUM_COLORS.surfaceLight },
            animatedStyle
          ]}>
            <Ionicons
              name={isPlaying ? 'radio' : 'disc'}
              size={18}
              color={colors.primary}
            />
          </Animated.View>
        </View>

        {/* Track Info */}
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
            style={styles.controlButton}
            onPress={(e) => {
              e.stopPropagation();
              togglePlayPause();
            }}
            disabled={isLoading}
          >
            <Ionicons
              name={isLoading ? 'hourglass' : isPlaying ? 'pause' : 'play'}
              size={26}
              color={colors.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={(e) => {
              e.stopPropagation();
              skipNext();
            }}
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
    bottom: 70,
    left: 0,
    right: 0,
    borderTopWidth: 1,
  },
  progressContainer: {
    height: 3,
  },
  progressBar: {
    height: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  artworkContainer: {
    position: 'relative',
  },
  artworkGlow: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: 10,
    top: -2,
    left: -2,
  },
  artwork: {
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  artist: {
    fontSize: 12,
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButton: {
    padding: 8,
  },
});
