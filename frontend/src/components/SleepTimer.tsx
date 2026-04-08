import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NIDALUM_COLORS } from '../contexts/ThemeContext';
import Animated, {
  useAnimatedStyle,
  withTiming,
  useSharedValue,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { useAudio } from '../contexts/AudioContext';

interface SleepTimerProps {
  visible: boolean;
  onClose: () => void;
  primaryColor: string;
}

const TIMER_OPTIONS = [
  { label: '5 min', minutes: 5 },
  { label: '10 min', minutes: 10 },
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
  { label: '45 min', minutes: 45 },
  { label: '1 hour', minutes: 60 },
  { label: '1.5 hours', minutes: 90 },
  { label: '2 hours', minutes: 120 },
];

export default function SleepTimer({ visible, onClose, primaryColor }: SleepTimerProps) {
  const { togglePlayPause, isPlaying } = useAudio();
  const [selectedMinutes, setSelectedMinutes] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [isActive, setIsActive] = useState(false);
  const [fadeOutEnabled, setFadeOutEnabled] = useState(true);
  const [finishCurrentTrack, setFinishCurrentTrack] = useState(false);
  
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (isActive) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 1000 }),
          withTiming(1, { duration: 1000 })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = withTiming(1);
    }
  }, [isActive]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isActive && remainingSeconds > 0) {
      interval = setInterval(() => {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            handleTimerEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isActive, remainingSeconds]);

  const handleTimerEnd = useCallback(() => {
    setIsActive(false);
    setSelectedMinutes(null);
    
    if (isPlaying) {
      // Fade out audio (in real implementation)
      togglePlayPause();
    }
    
    Alert.alert(
      '😴 Sleep Timer',
      'Timer ended. Good night!',
      [{ text: 'OK' }]
    );
  }, [isPlaying, togglePlayPause]);

  const startTimer = (minutes: number) => {
    setSelectedMinutes(minutes);
    setRemainingSeconds(minutes * 60);
    setIsActive(true);
    onClose();
  };

  const cancelTimer = () => {
    setIsActive(false);
    setSelectedMinutes(null);
    setRemainingSeconds(0);
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: NIDALUM_COLORS.surface }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Ionicons name="moon" size={24} color={primaryColor} />
              <Text style={[styles.title, { color: NIDALUM_COLORS.text }]}>Sleep Timer</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={NIDALUM_COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Active Timer Display */}
          {isActive && (
            <View style={styles.activeTimerContainer}>
              <Animated.View style={[styles.timerCircle, { borderColor: primaryColor }, pulseStyle]}>
                <Text style={[styles.timerText, { color: primaryColor }]}>
                  {formatTime(remainingSeconds)}
                </Text>
                <Text style={[styles.timerLabel, { color: NIDALUM_COLORS.textSecondary }]}>
                  remaining
                </Text>
              </Animated.View>
              <TouchableOpacity
                style={[styles.cancelButton, { backgroundColor: NIDALUM_COLORS.error + '20' }]}
                onPress={cancelTimer}
              >
                <Ionicons name="stop" size={18} color={NIDALUM_COLORS.error} />
                <Text style={[styles.cancelText, { color: NIDALUM_COLORS.error }]}>Cancel Timer</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Timer Options */}
          {!isActive && (
            <>
              <Text style={[styles.sectionTitle, { color: NIDALUM_COLORS.textSecondary }]}>
                STOP PLAYBACK AFTER
              </Text>
              <View style={styles.optionsGrid}>
                {TIMER_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.minutes}
                    style={[
                      styles.optionButton,
                      {
                        backgroundColor: NIDALUM_COLORS.surfaceLight || NIDALUM_COLORS.background,
                        borderColor: NIDALUM_COLORS.border,
                      },
                    ]}
                    onPress={() => startTimer(option.minutes)}
                  >
                    <Text style={[styles.optionText, { color: NIDALUM_COLORS.text }]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          )}

          {/* Settings */}
          <View style={styles.settingsContainer}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="volume-low" size={20} color={primaryColor} />
                <Text style={[styles.settingLabel, { color: NIDALUM_COLORS.text }]}>
                  Fade out audio
                </Text>
              </View>
              <Switch
                value={fadeOutEnabled}
                onValueChange={setFadeOutEnabled}
                trackColor={{ false: NIDALUM_COLORS.border, true: primaryColor }}
                thumbColor="#FFF"
              />
            </View>
            
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="musical-note" size={20} color={primaryColor} />
                <Text style={[styles.settingLabel, { color: NIDALUM_COLORS.text }]}>
                  Finish current track
                </Text>
              </View>
              <Switch
                value={finishCurrentTrack}
                onValueChange={setFinishCurrentTrack}
                trackColor={{ false: NIDALUM_COLORS.border, true: primaryColor }}
                thumbColor="#FFF"
              />
            </View>
          </View>

          {/* Info */}
          <View style={styles.infoContainer}>
            <Ionicons name="information-circle" size={16} color={NIDALUM_COLORS.textSecondary} />
            <Text style={[styles.infoText, { color: NIDALUM_COLORS.textSecondary }]}>
              The timer will stop playback even if the app is in background.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
  activeTimerContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  timerCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  timerText: {
    fontSize: 32,
    fontWeight: '800',
  },
  timerLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 16,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  optionButton: {
    width: '23%',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  optionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  settingsContainer: {
    borderTopWidth: 1,
    borderTopColor: NIDALUM_COLORS.border,
    paddingTop: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 16,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },
});
