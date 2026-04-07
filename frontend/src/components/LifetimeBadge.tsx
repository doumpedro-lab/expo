import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NIDALUM_COLORS } from '../contexts/ThemeContext';
import { useLicense } from '../contexts/LicenseContext';
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
} from 'react-native-reanimated';
import { useEffect } from 'react';

export default function LifetimeBadge() {
  const { isLifetimePurchased } = useLicense();
  const shimmer = useSharedValue(0);

  useEffect(() => {
    if (isLifetimePurchased) {
      shimmer.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 2000 }),
          withTiming(0, { duration: 2000 })
        ),
        -1,
        true
      );
    }
  }, [isLifetimePurchased]);

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: 0.3 + shimmer.value * 0.4,
  }));

  if (!isLifetimePurchased) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.glow, shimmerStyle]} />
      <Ionicons name="diamond" size={16} color="#FFD700" />
      <Text style={styles.text}>LIFETIME</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
    gap: 6,
    position: 'relative',
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FFD700',
  },
  text: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFD700',
    letterSpacing: 1,
  },
});
