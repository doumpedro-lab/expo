import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NIDALUM_COLORS } from '../contexts/ThemeContext';
import { useAudio } from '../contexts/AudioContext';
import Animated, {
  useAnimatedStyle,
  withTiming,
  FadeIn,
} from 'react-native-reanimated';

interface QueueModalProps {
  visible: boolean;
  onClose: () => void;
  primaryColor: string;
}

export default function QueueModal({ visible, onClose, primaryColor }: QueueModalProps) {
  const { queue, queueIndex, currentTrack, playTrack } = useAudio();

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: NIDALUM_COLORS.surface }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Ionicons name="list" size={24} color={primaryColor} />
              <Text style={[styles.title, { color: NIDALUM_COLORS.text }]}>Play Queue</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={NIDALUM_COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          {/* Now Playing */}
          {currentTrack && (
            <View style={[styles.nowPlayingCard, { backgroundColor: primaryColor + '15' }]}>
              <View style={styles.nowPlayingBadge}>
                <Ionicons name="radio" size={14} color={primaryColor} />
                <Text style={[styles.nowPlayingLabel, { color: primaryColor }]}>NOW PLAYING</Text>
              </View>
              <Text style={[styles.nowPlayingTitle, { color: NIDALUM_COLORS.text }]} numberOfLines={1}>
                {currentTrack.title}
              </Text>
              <Text style={[styles.nowPlayingArtist, { color: NIDALUM_COLORS.textSecondary }]}>
                {currentTrack.artist}
              </Text>
            </View>
          )}

          {/* Queue Label */}
          <Text style={[styles.sectionTitle, { color: NIDALUM_COLORS.textSecondary }]}>
            UP NEXT • {queue.length - queueIndex - 1} tracks
          </Text>

          {/* Queue List */}
          <Animated.ScrollView 
            style={styles.queueList}
            showsVerticalScrollIndicator={false}
            entering={FadeIn.duration(300)}
          >
            {queue.slice(queueIndex + 1).map((track, index) => (
              <TouchableOpacity
                key={track.id}
                style={styles.queueItem}
                onPress={() => {
                  playTrack(track, queue);
                  onClose();
                }}
              >
                <View style={[styles.queueNumber, { backgroundColor: NIDALUM_COLORS.background }]}>
                  <Text style={[styles.queueNumberText, { color: NIDALUM_COLORS.textSecondary }]}>
                    {index + 1}
                  </Text>
                </View>
                <View style={styles.queueTrackInfo}>
                  <Text style={[styles.queueTrackTitle, { color: NIDALUM_COLORS.text }]} numberOfLines={1}>
                    {track.title}
                  </Text>
                  <Text style={[styles.queueTrackArtist, { color: NIDALUM_COLORS.textSecondary }]}>
                    {track.artist}
                  </Text>
                </View>
                <Text style={[styles.queueDuration, { color: NIDALUM_COLORS.textSecondary }]}>
                  {formatDuration(track.duration)}
                </Text>
              </TouchableOpacity>
            ))}
            
            {queue.length - queueIndex - 1 === 0 && (
              <View style={styles.emptyQueue}>
                <Ionicons name="list-outline" size={48} color={NIDALUM_COLORS.textSecondary} />
                <Text style={[styles.emptyText, { color: NIDALUM_COLORS.textSecondary }]}>
                  No more tracks in queue
                </Text>
              </View>
            )}
            <View style={{ height: 40 }} />
          </Animated.ScrollView>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: NIDALUM_COLORS.background }]}>
              <Ionicons name="shuffle" size={20} color={NIDALUM_COLORS.textSecondary} />
              <Text style={[styles.actionText, { color: NIDALUM_COLORS.textSecondary }]}>Shuffle</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: NIDALUM_COLORS.background }]}>
              <Ionicons name="save-outline" size={20} color={NIDALUM_COLORS.textSecondary} />
              <Text style={[styles.actionText, { color: NIDALUM_COLORS.textSecondary }]}>Save as Playlist</Text>
            </TouchableOpacity>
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
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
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
  nowPlayingCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
  },
  nowPlayingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  nowPlayingLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  nowPlayingTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  nowPlayingArtist: {
    fontSize: 13,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  queueList: {
    flex: 1,
    maxHeight: 300,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  queueNumber: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  queueNumberText: {
    fontSize: 12,
    fontWeight: '600',
  },
  queueTrackInfo: {
    flex: 1,
    marginLeft: 12,
  },
  queueTrackTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  queueTrackArtist: {
    fontSize: 12,
    marginTop: 2,
  },
  queueDuration: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyQueue: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 14,
    marginTop: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
