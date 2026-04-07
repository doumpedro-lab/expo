import React from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NIDALUM_COLORS } from '../contexts/ThemeContext';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from 'react-native-reanimated';

interface PlayerControlsProps {
  isPlaying: boolean;
  isLoading: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  repeatMode: 'off' | 'one' | 'all';
  onRepeatToggle: () => void;
  shuffle: boolean;
  onShuffleToggle: () => void;
  primaryColor: string;
}

export default function PlayerControls({
  isPlaying,
  isLoading,
  onPlayPause,
  onNext,
  onPrevious,
  repeatMode,
  onRepeatToggle,
  shuffle,
  onShuffleToggle,
  primaryColor,
}: PlayerControlsProps) {
  const playButtonScale = useSharedValue(1);

  const handlePlayPress = async () => {
    if (Platform.OS !== 'web') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    playButtonScale.value = withSpring(0.9, {}, () => {
      playButtonScale.value = withSpring(1);
    });
    onPlayPause();
  };

  const playButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playButtonScale.value }],
  }));

  const getRepeatIcon = () => {
    switch (repeatMode) {
      case 'one':
        return 'repeat';
      case 'all':
        return 'repeat';
      default:
        return 'repeat';
    }
  };

  return (
    <View style={styles.container}>
      {/* Secondary Controls Row */}
      <View style={styles.secondaryRow}>
        <TouchableOpacity
          style={[
            styles.secondaryButton,
            shuffle && { backgroundColor: primaryColor + '20' },
          ]}
          onPress={onShuffleToggle}
        >
          <Ionicons
            name="shuffle"
            size={22}
            color={shuffle ? primaryColor : NIDALUM_COLORS.textSecondary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.secondaryButton,
            repeatMode !== 'off' && { backgroundColor: primaryColor + '20' },
          ]}
          onPress={onRepeatToggle}
        >
          <Ionicons
            name={getRepeatIcon()}
            size={22}
            color={repeatMode !== 'off' ? primaryColor : NIDALUM_COLORS.textSecondary}
          />
          {repeatMode === 'one' && (
            <View style={[styles.repeatBadge, { backgroundColor: primaryColor }]}>
              <Ionicons name="remove" size={8} color={NIDALUM_COLORS.background} />
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Main Controls Row */}
      <View style={styles.mainRow}>
        {/* Previous */}
        <TouchableOpacity style={styles.skipButton} onPress={onPrevious}>
          <Ionicons name="play-skip-back" size={32} color={NIDALUM_COLORS.text} />
        </TouchableOpacity>

        {/* Play/Pause Button */}
        <Animated.View style={playButtonStyle}>
          <TouchableOpacity
            style={[
              styles.playButton,
              {
                backgroundColor: primaryColor,
                shadowColor: primaryColor,
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0.6,
                shadowRadius: 20,
                elevation: 15,
              },
            ]}
            onPress={handlePlayPress}
            disabled={isLoading}
          >
            <Ionicons
              name={isLoading ? 'hourglass' : isPlaying ? 'pause' : 'play'}
              size={38}
              color={NIDALUM_COLORS.background}
              style={!isPlaying && !isLoading ? { marginLeft: 4 } : {}}
            />
          </TouchableOpacity>
        </Animated.View>

        {/* Next */}
        <TouchableOpacity style={styles.skipButton} onPress={onNext}>
          <Ionicons name="play-skip-forward" size={32} color={NIDALUM_COLORS.text} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  secondaryRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 48,
    marginBottom: 20,
  },
  secondaryButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  repeatBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  skipButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
