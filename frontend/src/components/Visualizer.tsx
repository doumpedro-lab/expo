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

const { width } = Dimensions.get('window');
const ARTWORK_SIZE = width * 0.7;
const NUM_BARS = 24;

interface VisualizerProps {
  isPlaying: boolean;
  color: string;
}

export default function Visualizer({ isPlaying, color }: VisualizerProps) {
  const bars = Array.from({ length: NUM_BARS }, (_, i) => i);

  return (
    <View style={styles.container} pointerEvents="none">
      {bars.map((_, index) => (
        <VisualizerBar
          key={index}
          index={index}
          total={NUM_BARS}
          isPlaying={isPlaying}
          color={color}
        />
      ))}
    </View>
  );
}

function VisualizerBar({
  index,
  total,
  isPlaying,
  color,
}: {
  index: number;
  total: number;
  isPlaying: boolean;
  color: string;
}) {
  const height = useSharedValue(10);
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    if (isPlaying) {
      const randomDuration = 200 + Math.random() * 300;
      const randomDelay = Math.random() * 500;
      const randomHeight = 15 + Math.random() * 30;

      height.value = withDelay(
        randomDelay,
        withRepeat(
          withSequence(
            withTiming(randomHeight, {
              duration: randomDuration,
              easing: Easing.inOut(Easing.ease),
            }),
            withTiming(8 + Math.random() * 10, {
              duration: randomDuration,
              easing: Easing.inOut(Easing.ease),
            })
          ),
          -1,
          true
        )
      );

      opacity.value = withDelay(
        randomDelay,
        withRepeat(
          withSequence(
            withTiming(0.6 + Math.random() * 0.4, { duration: randomDuration }),
            withTiming(0.3, { duration: randomDuration })
          ),
          -1,
          true
        )
      );
    } else {
      height.value = withTiming(10, { duration: 500 });
      opacity.value = withTiming(0.3, { duration: 500 });
    }
  }, [isPlaying]);

  const angle = (index / total) * 360;
  const radius = ARTWORK_SIZE / 2 + 20;

  const animatedStyle = useAnimatedStyle(() => ({
    height: height.value,
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.bar,
        {
          backgroundColor: color,
          transform: [
            { rotate: `${angle}deg` },
            { translateY: -radius },
          ],
        },
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    width: ARTWORK_SIZE + 80,
    height: ARTWORK_SIZE + 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    position: 'absolute',
    width: 3,
    borderRadius: 2,
  },
});
