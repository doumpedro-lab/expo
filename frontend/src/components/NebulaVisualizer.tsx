import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  Easing,
} from 'react-native-reanimated';
import { NIDALUM_COLORS } from '../contexts/ThemeContext';

const { width, height } = Dimensions.get('window');
const NUM_PARTICLES = 30;

interface NebulaVisualizerProps {
  isPlaying: boolean;
  color: string;
}

function Particle({ index, isPlaying, color }: { index: number; isPlaying: boolean; color: string }) {
  const translateX = useSharedValue(Math.random() * width);
  const translateY = useSharedValue(Math.random() * height * 0.6);
  const scale = useSharedValue(0.5 + Math.random() * 0.5);
  const opacity = useSharedValue(0.1 + Math.random() * 0.2);

  useEffect(() => {
    if (isPlaying) {
      const duration = 3000 + Math.random() * 4000;
      const delay = Math.random() * 2000;

      translateX.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(Math.random() * width, { duration, easing: Easing.inOut(Easing.ease) }),
            withTiming(Math.random() * width, { duration, easing: Easing.inOut(Easing.ease) })
          ),
          -1,
          true
        )
      );

      translateY.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(Math.random() * height * 0.5, { duration, easing: Easing.inOut(Easing.ease) }),
            withTiming(Math.random() * height * 0.5, { duration, easing: Easing.inOut(Easing.ease) })
          ),
          -1,
          true
        )
      );

      scale.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(0.8 + Math.random() * 0.4, { duration: duration / 2 }),
            withTiming(0.4 + Math.random() * 0.3, { duration: duration / 2 })
          ),
          -1,
          true
        )
      );

      opacity.value = withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(0.3 + Math.random() * 0.3, { duration: duration / 2 }),
            withTiming(0.1, { duration: duration / 2 })
          ),
          -1,
          true
        )
      );
    } else {
      opacity.value = withTiming(0.05, { duration: 1000 });
    }
  }, [isPlaying]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  const size = 40 + Math.random() * 80;
  const isSecondary = index % 3 === 0;

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: isSecondary ? NIDALUM_COLORS.secondary : color,
        },
        animatedStyle,
      ]}
    />
  );
}

export default function NebulaVisualizer({ isPlaying, color }: NebulaVisualizerProps) {
  const particles = Array.from({ length: NUM_PARTICLES }, (_, i) => i);

  return (
    <View style={styles.container} pointerEvents="none">
      {particles.map((index) => (
        <Particle key={index} index={index} isPlaying={isPlaying} color={color} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  particle: {
    position: 'absolute',
  },
});
