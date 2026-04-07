import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  runOnJS,
} from 'react-native-reanimated';

interface SliderProps {
  value: number;
  minimumValue: number;
  maximumValue: number;
  onValueChange: (value: number) => void;
  minimumTrackTintColor?: string;
  maximumTrackTintColor?: string;
  thumbTintColor?: string;
  vertical?: boolean;
}

export default function Slider({
  value,
  minimumValue,
  maximumValue,
  onValueChange,
  minimumTrackTintColor = '#8B5CF6',
  maximumTrackTintColor = '#333',
  thumbTintColor = '#8B5CF6',
  vertical = false,
}: SliderProps) {
  const trackWidth = useSharedValue(0);
  const progress = useSharedValue(
    ((value - minimumValue) / (maximumValue - minimumValue)) * 100
  );

  React.useEffect(() => {
    progress.value = ((value - minimumValue) / (maximumValue - minimumValue)) * 100;
  }, [value, minimumValue, maximumValue]);

  const updateValue = (percentage: number) => {
    const newValue = minimumValue + (percentage / 100) * (maximumValue - minimumValue);
    onValueChange(Math.max(minimumValue, Math.min(maximumValue, newValue)));
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      let percentage: number;
      if (vertical) {
        percentage = 100 - ((event.y / 120) * 100);
      } else {
        percentage = (event.x / (trackWidth.value || 1)) * 100;
      }
      percentage = Math.max(0, Math.min(100, percentage));
      progress.value = percentage;
      runOnJS(updateValue)(percentage);
    });

  const tapGesture = Gesture.Tap()
    .onEnd((event) => {
      let percentage: number;
      if (vertical) {
        percentage = 100 - ((event.y / 120) * 100);
      } else {
        percentage = (event.x / (trackWidth.value || 1)) * 100;
      }
      percentage = Math.max(0, Math.min(100, percentage));
      progress.value = percentage;
      runOnJS(updateValue)(percentage);
    });

  const gesture = Gesture.Race(panGesture, tapGesture);

  const trackStyle = useAnimatedStyle(() => {
    if (vertical) {
      return {
        height: `${progress.value}%`,
      };
    }
    return {
      width: `${progress.value}%`,
    };
  });

  const thumbStyle = useAnimatedStyle(() => {
    if (vertical) {
      return {
        bottom: `${progress.value}%`,
        transform: [{ translateY: 8 }],
      };
    }
    return {
      left: `${progress.value}%`,
      transform: [{ translateX: -8 }],
    };
  });

  if (vertical) {
    return (
      <GestureDetector gesture={gesture}>
        <View style={styles.verticalContainer}>
          <View style={[styles.verticalTrack, { backgroundColor: maximumTrackTintColor }]}>
            <Animated.View
              style={[
                styles.verticalProgress,
                { backgroundColor: minimumTrackTintColor },
                trackStyle,
              ]}
            />
          </View>
          <Animated.View
            style={[
              styles.verticalThumb,
              { backgroundColor: thumbTintColor },
              thumbStyle,
            ]}
          />
        </View>
      </GestureDetector>
    );
  }

  return (
    <GestureDetector gesture={gesture}>
      <View
        style={styles.container}
        onLayout={(e) => {
          trackWidth.value = e.nativeEvent.layout.width;
        }}
      >
        <View style={[styles.track, { backgroundColor: maximumTrackTintColor }]}>
          <Animated.View
            style={[
              styles.progress,
              { backgroundColor: minimumTrackTintColor },
              trackStyle,
            ]}
          />
        </View>
        <Animated.View
          style={[
            styles.thumb,
            { backgroundColor: thumbTintColor },
            thumbStyle,
          ]}
        />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 40,
    justifyContent: 'center',
    position: 'relative',
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
    borderRadius: 2,
  },
  thumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  // Vertical styles
  verticalContainer: {
    width: 20,
    height: 120,
    alignItems: 'center',
    position: 'relative',
  },
  verticalTrack: {
    width: 4,
    height: '100%',
    borderRadius: 2,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  verticalProgress: {
    width: '100%',
    borderRadius: 2,
  },
  verticalThumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    left: 2,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
