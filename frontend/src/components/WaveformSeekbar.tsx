import React, { useMemo } from 'react';
import { View, StyleSheet, TouchableWithoutFeedback, Dimensions } from 'react-native';
import { NIDALUM_COLORS } from '../contexts/ThemeContext';
import Svg, { Rect, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';

const { width } = Dimensions.get('window');
const SEEKBAR_WIDTH = width - 48;
const SEEKBAR_HEIGHT = 48;
const NUM_BARS = 60;

interface WaveformSeekbarProps {
  position: number;
  duration: number;
  onSeek: (position: number) => void;
  primaryColor: string;
  secondaryColor: string;
}

export default function WaveformSeekbar({
  position,
  duration,
  onSeek,
  primaryColor,
  secondaryColor,
}: WaveformSeekbarProps) {
  // Generate fake waveform data
  const waveformData = useMemo(() => {
    return Array.from({ length: NUM_BARS }, () => Math.random() * 0.7 + 0.3);
  }, []);

  const progress = duration > 0 ? position / duration : 0;
  const progressIndex = Math.floor(progress * NUM_BARS);
  const barWidth = (SEEKBAR_WIDTH - (NUM_BARS - 1) * 2) / NUM_BARS;

  const handlePress = (event: any) => {
    const x = event.nativeEvent.locationX;
    const newProgress = x / SEEKBAR_WIDTH;
    const newPosition = newProgress * duration;
    onSeek(Math.max(0, Math.min(duration, newPosition)));
  };

  return (
    <TouchableWithoutFeedback onPress={handlePress}>
      <View style={styles.container}>
        <Svg width={SEEKBAR_WIDTH} height={SEEKBAR_HEIGHT}>
          <Defs>
            <SvgLinearGradient id="progressGradient" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={primaryColor} stopOpacity="1" />
              <Stop offset="1" stopColor={secondaryColor} stopOpacity="1" />
            </SvgLinearGradient>
          </Defs>
          
          {waveformData.map((height, index) => {
            const barHeight = height * (SEEKBAR_HEIGHT - 8);
            const x = index * (barWidth + 2);
            const y = (SEEKBAR_HEIGHT - barHeight) / 2;
            const isPlayed = index <= progressIndex;
            
            return (
              <Rect
                key={index}
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={barWidth / 2}
                fill={isPlayed ? 'url(#progressGradient)' : NIDALUM_COLORS.surfaceLight}
                opacity={isPlayed ? 1 : 0.5}
              />
            );
          })}
        </Svg>
        
        {/* Progress indicator */}
        <View 
          style={[
            styles.progressIndicator,
            {
              left: progress * SEEKBAR_WIDTH - 2,
              backgroundColor: primaryColor,
              shadowColor: primaryColor,
            },
          ]}
        />
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SEEKBAR_WIDTH,
    height: SEEKBAR_HEIGHT,
    justifyContent: 'center',
    position: 'relative',
  },
  progressIndicator: {
    position: 'absolute',
    width: 4,
    height: SEEKBAR_HEIGHT + 8,
    top: -4,
    borderRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 8,
  },
});
